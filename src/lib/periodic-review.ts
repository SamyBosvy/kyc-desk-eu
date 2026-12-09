// What changed between the previous decision and the periodic review in progress.
type P = { full_name: string; roles?: string[] | null; pep?: string | null };
export type ReviewChange = { key: string; vars?: Record<string, string> };

export function reviewChanges(prev: { risk?: string | null | undefined; volume?: number | string | null | undefined }, now: { risk: string; expected_volume: number | string }, prevPeople: P[] | null, people: P[]): ReviewChange[] {
  const out: ReviewChange[] = [];
  if (prev.risk && prev.risk !== now.risk) out.push({ key: 'pr_risk', vars: { from: prev.risk, to: now.risk } });
  const pv = Number(prev.volume ?? 0), nv = Number(now.expected_volume);
  if (pv && Math.abs(nv - pv) / pv >= 0.2) out.push({ key: 'pr_volume', vars: { from: String(pv), to: String(nv) } });
  if (prevPeople) {
    const before = new Set(prevPeople.map((p) => p.full_name)), after = new Set(people.map((p) => p.full_name));
    for (const n of after) if (!before.has(n)) out.push({ key: 'pr_personNew', vars: { name: n } });
    for (const n of before) if (!after.has(n)) out.push({ key: 'pr_personGone', vars: { name: n } });
    for (const p of people) { const o = prevPeople.find((x) => x.full_name === p.full_name); if (o && (o.pep ?? 'none') !== (p.pep ?? 'none')) out.push({ key: 'pr_pep', vars: { name: p.full_name } }); }
  }
  return out;
}
