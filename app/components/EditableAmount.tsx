"use client";

import { useEffect, useRef, useState } from "react";

// Keep the editing text separate from the last valid amount so backspace,
// intermediate decimals and an empty draft do not restore the old value.
export default function EditableAmount({ value, min = 0, max = 1e12, onChange }: {
  value: number; min?: number; max?: number; onChange: (value: number) => void;
}) {
  const [draft, setDraft] = useState(String(value));
  const focused = useRef(false);
  useEffect(() => { if (!focused.current) setDraft(String(value)); }, [value]);
  return <input type="number" inputMode="decimal" min={min} max={max} step="0.01" value={draft}
    onFocus={() => { focused.current = true; }}
    onChange={(event) => {
      setDraft(event.currentTarget.value);
      if (event.currentTarget.value !== "" && event.currentTarget.validity.valid) onChange(event.currentTarget.valueAsNumber);
    }}
    onBlur={(event) => {
      focused.current = false;
      if (event.currentTarget.value === "" && !event.currentTarget.validity.badInput && min === 0) {
        onChange(0); setDraft("0");
      } else if (!event.currentTarget.validity.valid || event.currentTarget.value === "") {
        setDraft(String(value));
      } else setDraft(String(event.currentTarget.valueAsNumber));
    }} />;
}
