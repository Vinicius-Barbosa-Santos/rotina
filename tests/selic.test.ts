import test from "node:test";
import assert from "node:assert/strict";
import { createSelicReader, parseSelic, isSelicQuote } from "../lib/selic.ts";
const now = new Date("2026-12-07T12:00:00Z");
test("validates annual Selic, decimal comma and reference dates", () => {
  assert.equal(parseSelic([{ data: "07/12/2026", valor: "13,75" }], now).rate, 13.75);
  for (const data of [[], [{ data: "31/02/2026", valor: "13" }], [{ data: "08/12/2026", valor: "13" }], [{ data: "07/12/2026", valor: "" }]]) {
    assert.throws(() => parseSelic(data, now));
  }
  assert.equal(isSelicQuote({ rate: 10, date: "2026-99-99", checkedAt: now.toISOString() }), false);
});
test("coalesces requests, caches for one hour, and retains quote on failure", async () => {
  let calls = 0;
  let time = now.getTime();
  const fetcher = (async () => {
    calls++;
    if (calls > 1) throw new Error("offline");
    return new Response(JSON.stringify([{ data: "07/12/2026", valor: "13.75" }]));
  }) as typeof fetch;
  const read = createSelicReader(fetcher, () => new Date(time));
  const results = await Promise.all([read(), read()]);
  assert.equal(calls, 1);
  assert.equal(results[0].stale, false);
  await read();
  assert.equal(calls, 1);
  time += 3600001;
  const fallback = await read();
  assert.equal(calls, 2);
  assert.equal(fallback.stale, true);
  assert.equal(fallback.quote.rate, 13.75);
  assert.equal(fallback.quote.checkedAt, now.toISOString());
});
test("propagates failure if no quote has ever been received", async () => {
  const read = createSelicReader((async () => new Response("", { status: 503 })) as typeof fetch);
  await assert.rejects(read());
});
test("manual refresh bypasses valid cache and receives a changed rate", async () => {
  let calls = 0;
  const read = createSelicReader((async () => {
    calls++;
    return new Response(JSON.stringify([{ data: "07/12/2026", valor: calls === 1 ? "13.75" : "13.50" }]));
  }) as typeof fetch, () => now);
  assert.equal((await read()).quote.rate, 13.75);
  assert.equal((await read()).quote.rate, 13.75);
  assert.equal(calls, 1);
  assert.equal((await read(true)).quote.rate, 13.5);
  assert.equal(calls, 2);
});
