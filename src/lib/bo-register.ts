// AMLR Article 24: compare the beneficial owners we identified with the central register extract.
// A mismatch gives the customer 14 days to correct the register; if not, we report it to the register.
export type RegisterExtract = { register: string; extracted_at: string; owners: { name: string; share: number }[] };
export type BoDiscrepancy = { status: 'customer_asked' | 'corrected' | 'reported'; detected_at: string; customer_due: string; reported_at?: string; note?: string; believed?: string };

const norm = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/\s+/g, ' ').trim();

export function compareRegister(declared: { name: string; shares: number }[], extract: RegisterExtract | null) {
  if (!extract) return null;
  const rows = new Map<string, { name: string; declared: number | null; register: number | null }>();
  for (const d of declared) rows.set(norm(d.name), { name: d.name, declared: Math.round(d.shares), register: null });
  for (const r of extract.owners) { const k = norm(r.name); const v = rows.get(k); if (v) v.register = r.share; else rows.set(k, { name: r.name, declared: null, register: r.share }); }
  const list = [...rows.values()].map((r) => ({ ...r, issue: r.declared === null ? 'reg_only' : r.register === null ? 'decl_only' : Math.abs(r.declared - r.register) > 5 ? 'share' : null }));
  return { rows: list, mismatch: list.some((r) => r.issue) };
}

export function addDays(iso: string, n: number) { const d = new Date(iso + 'T00:00:00Z'); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); }
export function daysLeft(iso: string, now: Date) { return Math.ceil((new Date(iso + 'T23:59:59Z').getTime() - now.getTime()) / 86400000); }
