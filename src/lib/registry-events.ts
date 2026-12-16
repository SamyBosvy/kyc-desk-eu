// Perpetual KYC: registry and media events reopen only the checks they affect.
export type RegistryEventType = 'director_change' | 'ubo_change' | 'insolvency' | 'address_change' | 'document_expiry' | 'adverse_media';
export type RegistryEvent = { id: string; merchant_id: string; type: RegistryEventType; detail: string; at: string; assessed?: { material: boolean; note: string; by: string; at: string; review_case?: string } };

export const EVENT_SCOPE: Record<RegistryEventType, ('summary' | 'people' | 'ownership' | 'screening' | 'documents' | 'diligence' | 'tax' | 'risk')[]> = {
  director_change: ['people', 'screening', 'documents'],
  ubo_change: ['ownership', 'people', 'screening', 'diligence', 'risk'],
  insolvency: ['summary', 'risk'],
  address_change: ['summary', 'documents'],
  document_expiry: ['documents'],
  adverse_media: ['screening', 'risk'],
};

/** Pair raw audit rows (registry.event + registry.event_assessed) into events with their decision. */
export function pairEvents(rows: { id: string; merchant_id: string | null; action: string; after_data: unknown; actor_name: string | null; rationale: string | null; created_at: string }[]): RegistryEvent[] {
  const assessed = new Map(rows.filter((r) => r.action === 'registry.event_assessed').map((r) => { const a = (r.after_data ?? {}) as Record<string, unknown>; return [String(a['event_id']), { material: !!a['material'], note: r.rationale ?? '', by: r.actor_name ?? '', at: r.created_at }]; }));
  return rows.filter((r) => r.action === 'registry.event').map((r) => { const a = (r.after_data ?? {}) as Record<string, unknown>; return { id: r.id, merchant_id: r.merchant_id ?? '', type: a['type'] as RegistryEventType, detail: String(a['detail'] ?? r.rationale ?? ''), at: r.created_at, ...(assessed.has(r.id) ? { assessed: assessed.get(r.id)! } : {}) }; });
}

const M = (n: number) => `10000000-0000-4000-8000-${String(n).padStart(12, '0')}`;
/** Fictional feed for the public demo. */
export const DEMO_EVENTS: RegistryEvent[] = [
  { id: 'ev-1', merchant_id: M(6), type: 'director_change', detail: 'New director registered: Hugo Pluviel (appointed 1 Dec 2026). / Nouveau dirigeant enregistré\u202f: Hugo Pluviel (nommé le 1er décembre 2026).', at: '2026-12-02T08:00:00Z' },
  { id: 'ev-2', merchant_id: M(4), type: 'adverse_media', detail: 'Local article on a customs fine for bicycle imports. / Article local sur une amende douanière liée à des importations de vélos.', at: '2026-12-04T08:00:00Z' },
  { id: 'ev-3', merchant_id: M(2), type: 'document_expiry', detail: 'ID of Mila Virecourt expires on 20 January 2027. / La pièce d’identité de Mila Virecourt expire le 20 janvier 2027.', at: '2026-12-01T08:00:00Z' },
  { id: 'ev-4', merchant_id: M(3), type: 'address_change', detail: 'Registered office moved within Larkfen business park (Unit 4 to Unit 9). / Siège transféré au sein du parc d’activités de Larkfen (lot 4 vers lot 9).', at: '2026-11-29T08:00:00Z', assessed: { material: false, note: 'Same business park, same business; proof of address requested at the next review. / Même parc d’activités, même activité\u202f; justificatif demandé à la prochaine revue.', by: 'Elias Montrel', at: '2026-11-30T10:00:00Z' } },
];
