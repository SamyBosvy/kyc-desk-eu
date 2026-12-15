// Evidence index handed to the AI, and parsing of its cited answer.
// Every sentence of an AI draft must point at evidence ids (E1, E2…) so the analyst can check it.

export const AI_MODEL = 'openai/gpt-6-astra';

export type Evidence = { id: string; kind: 'company' | 'person' | 'document' | 'screening' | 'alert' | 'transaction' | 'media'; ref: string; label: string; fact: string };
export type AiSentence = { text: string; evidence: string[] };
export type AiRun = { sentences: AiSentence[]; steps: string[]; assumptions: string[]; evidence: Evidence[]; used: string[]; uncited: number; text: string };

type Row = Record<string, unknown>;
const s = (v: unknown) => (v === null || v === undefined ? '' : String(v));

export function buildEvidence(input: { merchant: Row; persons: Row[]; hits: Row[]; documents: Row[]; alert?: Row | null; transactions?: Row[]; searches?: Row[] }): Evidence[] {
  const out: Evidence[] = [];
  const add = (kind: Evidence['kind'], ref: string, label: string, fact: string) => out.push({ id: 'E' + (out.length + 1), kind, ref, label, fact });
  const m = input.merchant;
  add('company', s(m['id']), s(m['legal_name']), `${s(m['legal_name'])}, ${s(m['legal_form'])}, registration ${s(m['registration_number'])}, country ${s(m['country'])}, sector ${s(m['sector'])}, MCC ${s(m['mcc'])}, declared monthly volume EUR ${s(m['expected_volume'])}, recorded risk ${s(m['risk'])}, status ${s(m['status'])}`);
  for (const p of input.persons) add('person', s(p['id']), s(p['full_name']), `${s(p['full_name'])}, roles ${(p['roles'] as string[] | null)?.join('/') ?? ''}, nationality ${s(p['nationality'])}, residence ${s(p['residence'])}, PEP ${s(p['pep'])}`);
  for (const d of input.documents) add('document', s(d['id']), `${s(d['type'])} · ${s(d['name_on_document'])}`, `Document ${s(d['type'])} in the name of ${s(d['name_on_document'])}, status ${s(d['status'])}${d['expiry_date'] ? ', expires ' + s(d['expiry_date']) : ''}`);
  for (const h of input.hits) add('screening', s(h['id']), `${s(h['list_type'])} · ${s(h['matched_name'])}`, `Screening ${s(h['list_type'])} match "${s(h['matched_name'])}" score ${s(h['score'])}, disposition ${s(h['disposition']) || 'open'}`);
  if (input.alert) { const a = input.alert; add('alert', s(a['id']), s(a['reference']), `Alert ${s(a['reference'])} rule ${s(a['rule'])} score ${s(a['score'])} status ${s(a['status'])}, facts ${JSON.stringify(a['facts'] ?? {})}`); }
  for (const t of (input.transactions ?? []).slice(0, 30)) add('transaction', s(t['id']), `${s(t['occurred_at']).slice(0, 10)} · EUR ${s(t['amount'])}`, `${s(t['type'])} EUR ${s(t['amount'])} on ${s(t['occurred_at']).slice(0, 16)}, payer country ${s(t['payer_country'])}, card ${s(t['card_fingerprint'])}, ${s(t['channel'])}`);
  for (const q of input.searches ?? []) add('media', s(q['id']), s(q['terms']), `Media search "${s(q['terms'])}": ${s(q['conclusion'])}`);
  return out;
}

/** Parse the model's JSON. Unparseable answers keep their text but carry no citations, which the panel flags. */
export function parseAiRun(raw: string, evidence: Evidence[]): AiRun {
  const ids = new Set(evidence.map((e) => e.id));
  let parsed: { sentences?: unknown; steps?: unknown; assumptions?: unknown } | null = null;
  try { const start = raw.indexOf('{'); const end = raw.lastIndexOf('}'); parsed = JSON.parse(raw.slice(start, end + 1)); } catch { parsed = null; }
  const sentences: AiSentence[] = Array.isArray(parsed?.sentences)
    ? (parsed!.sentences as { text?: unknown; evidence?: unknown }[]).filter((x) => typeof x?.text === 'string').map((x) => ({ text: String(x.text), evidence: (Array.isArray(x.evidence) ? x.evidence : []).map(String).filter((id) => ids.has(id)) }))
    : raw.trim() ? [{ text: raw.trim(), evidence: [] }] : [];
  const list = (v: unknown) => (Array.isArray(v) ? v.map(String).filter(Boolean) : []);
  const used = [...new Set(sentences.flatMap((x) => x.evidence))];
  return { sentences, steps: list(parsed?.steps), assumptions: list(parsed?.assumptions), evidence: evidence.filter((e) => used.includes(e.id)), used, uncited: sentences.filter((x) => x.evidence.length === 0).length, text: sentences.map((x) => x.text).join(' ') };
}

/** Who did it, for audit timelines: the AI, a person, or a person accepting/editing an AI draft. */
export function actorKind(action: string, actorName?: string | null): 'ai' | 'human' | 'ai_human' {
  if (action.startsWith('ai.') && action.endsWith('_suggested')) return 'ai';
  if (actorName === 'AI assistant') return 'ai';
  if (action === 'ai.suggestion_accepted' || action === 'ai.suggestion_edited') return 'ai_human';
  return 'human';
}
