export function trajectoryAssessment(projected: number, goal: number) {
  if (!Number.isFinite(projected) || !Number.isFinite(goal) || goal <= 0) return { status: "unknown", label: "Dados insuficientes", ratio: null } as const;
  const ratio = Math.max(0, projected / goal);
  if (ratio >= 1) return { status: "good", label: "Bom · meta no prazo", ratio } as const;
  if (ratio >= 0.8) return { status: "improve", label: "Precisa melhorar · próximo da meta", ratio } as const;
  return { status: "attention", label: "Merece atenção · distante da meta", ratio } as const;
}
