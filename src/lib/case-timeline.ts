// One chronological feed per case: audit actions, documents, screening runs, alerts, decisions and memo
// versions. Each entry says what kind it is so the reader can filter.
import { visibleEvents, actionLabel } from './audit-labels';

export type TimelineEntry = { at: string; kind: 'action' | 'document' | 'screening' | 'alert' | 'decision' | 'memo' | 'ai'; title: string; detail?: string | undefined; actor?: string | null | undefined; action?: string | undefined };

export function caseTimeline(d: { audit: { created_at: string; action: string; actor_name: string | null; actor_id: string | null; rationale: string | null }[]; documents: { type: string; issue_date: string | null; name_on_document: string | null; status: string | null }[]; alerts: { created_at: string; reference: string; rule: string; status: string; disposed_at: string | null }[]; decisions: { created_at: string; approved_at: string | null; outcome: string; status: string }[]; memo: { sections: unknown; ai_used: boolean | null }[]; merchant: { facts: unknown } }, t: (k: string) => string): TimelineEntry[] {
  const out: TimelineEntry[] = [];
  for (const e of visibleEvents(d.audit)) out.push({ at: e.created_at, kind: e.action.startsWith('ai.') ? 'ai' : 'action', title: actionLabel(e.action, t), detail: e.rationale ?? undefined, actor: e.actor_name, action: e.action } as TimelineEntry);
  // Documents carry no verification time, so they are placed on their issue date and say so.
  const docLabel = (type: string) => t(type === 'address' ? 'proof_address' : type === 'tax' ? 'taxDoc' : type);
  for (const doc of d.documents) if (doc.issue_date) out.push({ at: doc.issue_date + 'T00:00:00Z', kind: 'document', title: docLabel(doc.type) + (doc.name_on_document ? ' · ' + doc.name_on_document : ''), detail: t('tl_doc_issued') + ' · ' + t('docStatus_' + (doc.status ?? 'pending')) });
  const runs = ((d.merchant.facts ?? {}) as Record<string, unknown>)['screening_runs'];
  if (Array.isArray(runs)) for (const r of runs as { at: string; subjects: number; added: number }[]) out.push({ at: r.at, kind: 'screening', title: t('tl_screening'), detail: t('tl_screening_detail').replace('{n}', String(r.subjects)).replace('{added}', String(r.added)) });
  for (const a of d.alerts) { out.push({ at: a.created_at, kind: 'alert', title: `${a.reference} · ${t(a.rule)}`, detail: t('tl_alert_raised') }); if (a.disposed_at) out.push({ at: a.disposed_at, kind: 'alert', title: `${a.reference} · ${t(a.status)}` }); }
  for (const dec of d.decisions) { out.push({ at: dec.created_at, kind: 'decision', title: `${t('tl_proposed')} · ${t(dec.outcome)}` }); if (dec.approved_at) out.push({ at: dec.approved_at, kind: 'decision', title: `${t('tl_approved')} · ${t(dec.status)}` }); }
  for (const m of d.memo) { const at = (m.sections as Record<string, unknown> | null)?.['_saved_at']; if (typeof at === 'string') out.push({ at, kind: 'memo', title: t('tl_memo'), detail: m.ai_used ? t('ai_actor_ai_human') : undefined }); }
  return out.sort((a, b) => b.at.localeCompare(a.at));
}
