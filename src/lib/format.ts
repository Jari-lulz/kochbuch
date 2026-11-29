/** 210 → "3 Std. 30 Min.", 45 → "45 Min.", 120 → "2 Std." */
export function dauer(minuten: number): string {
  const h = Math.floor(minuten / 60);
  const m = minuten % 60;
  if (!h) return `${m} Min.`;
  return m ? `${h} Std. ${m} Min.` : `${h} Std.`;
}
