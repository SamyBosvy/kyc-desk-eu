export type SearchHit = { kind: 'page' | 'case' | 'person' | 'alert'; id: string; title: string; subtitle: string; caseId?: string };

const norm = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

type Data = {
  merchants: { id: string; legal_name: string; reference: string; registration_number?: string | null; country: string }[];
  alerts: { id: string; reference: string; rule: string; merchant_id: string }[];
  persons: { id: string; merchant_id: string; full_name: string }[];
};

/** Searches cases, people and alerts; every query word must match. Starts-with matches rank first. */
export function globalSearch(q: string, data: Data, pages: SearchHit[], ruleName: (r: string) => string, limit = 12): SearchHit[] {
  const words = norm(q).split(/\s+/).filter(Boolean);
  if (!words.length) return pages.slice(0, limit);
  const name = (id: string) => data.merchants.find((m) => m.id === id);
  const all: SearchHit[] = [
    ...pages,
    ...data.merchants.map((m) => ({ kind: 'case' as const, id: m.id, title: m.legal_name, subtitle: `${m.reference} · ${m.country}${m.registration_number ? ' · ' + m.registration_number : ''}` })),
    ...data.persons.map((p) => ({ kind: 'person' as const, id: p.id, caseId: p.merchant_id, title: p.full_name, subtitle: `${name(p.merchant_id)?.legal_name ?? ''} · ${name(p.merchant_id)?.reference ?? ''}` })),
    ...data.alerts.map((a) => ({ kind: 'alert' as const, id: a.id, title: `${a.reference} · ${ruleName(a.rule)}`, subtitle: name(a.merchant_id)?.legal_name ?? '' })),
  ];
  return all
    .map((h) => {
      const hay = norm(`${h.title} ${h.subtitle}`);
      if (!words.every((w) => hay.includes(w))) return null;
      const rank = norm(h.title).startsWith(words[0]!) ? 0 : 1;
      return { h, rank };
    })
    .filter((x): x is { h: SearchHit; rank: number } => x !== null)
    .sort((a, b) => a.rank - b.rank)
    .slice(0, limit)
    .map((x) => x.h);
}
