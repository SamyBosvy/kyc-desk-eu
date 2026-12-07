import { Link } from '@tanstack/react-router';
import { AlertTriangle, FileText, ShieldAlert, ShieldCheck, Network } from 'lucide-react';
import { useI18n, dateLabel } from '@/lib/i18n';
import { documentWarnings } from '@/lib/compliance';
import { documentReason } from '@/lib/document-reasons';
import { Badge, Avatar } from './primitives';

type Person = { id: string; full_name: string; roles: string[]; pep: string; date_of_birth: string | null; nationality: string; residence: string; id_reference: string };
type Doc = { id: string; person_id: string | null; type: string; status: string; issue_date: string | null; expiry_date: string | null; name_on_document: string };
type Hit = { id: string; person_id: string | null; matched_name: string; list_type: string; score: number; disposition: string };
type Ubo = { name: string; shares: number; qualifies: boolean; paths: { steps: { name: string; pct: number }[]; total: number }[] };

/** One card per person: roles, PEP status, identity, ownership, their documents and screening hits. */
export function PeopleTab({ persons, documents, hits, ubos, now, docLabel, pct }: { persons: Person[]; documents: Doc[]; hits: Hit[]; ubos: Ubo[]; now: Date; docLabel: (t: string) => string; pct: (n: number) => string }) {
  const { t, language } = useI18n();
  if (!persons.length) return <p className="muted">{t('p_none')}</p>;
  return (
    <div className="people-grid">
      {persons.map((p) => {
        const ubo = ubos.find((u) => u.name.trim().toLowerCase() === p.full_name.trim().toLowerCase());
        const docs = documents.filter((d) => d.person_id === p.id);
        const myHits = hits.filter((h) => h.person_id === p.id);
        const missing = ['id', 'address'].filter((type) => !docs.some((d) => d.type === type));
        const pep = p.pep && p.pep !== 'none';
        return (
          <section key={p.id} className="panel person-card">
            <div className="person-head">
              <Avatar name={p.full_name} />
              <div>
                <h3>{p.full_name}</h3>
                <div className="person-badges">
                  {p.roles.map((r) => (
                    <span key={r} className="badge">{t(r)}</span>
                  ))}
                  {pep ? (
                    <span className="badge risk-high"><ShieldAlert size={11} /> {t(p.pep)}</span>
                  ) : (
                    <span className="badge risk-low"><ShieldCheck size={11} /> {t('p_notPep')}</span>
                  )}
                </div>
              </div>
            </div>
            <dl className="person-facts">
              <div><dt>{t('birth')}</dt><dd>{p.date_of_birth ? dateLabel(p.date_of_birth, language) : '—'}</dd></div>
              <div><dt>{t('nationality')}</dt><dd>{p.nationality || '—'}</dd></div>
              <div><dt>{t('p_residence')}</dt><dd>{p.residence || '—'}</dd></div>
              <div><dt>{t('p_idRef')}</dt><dd className="mono">{p.id_reference || '—'}</dd></div>
            </dl>
            <section className="person-section">
              <h4><Network size={13} /> {t('p_ownership')}</h4>
              {ubo ? (
                <>
                  <p>
                    <strong>{pct(ubo.shares)}</strong> {ubo.paths.every((x) => x.steps.length === 1) ? t('p_direct') : ubo.paths.every((x) => x.steps.length > 1) ? t('p_indirectOnly') : t('p_indirect')} · {ubo.qualifies ? t('uboVerdict') : t('notUbo')}
                  </p>
                  {ubo.paths.filter((path) => path.steps.length > 1 || ubo.paths.length > 1).map((path, i) => (
                    <p key={i} className="mono small">{path.steps.map((s) => `${s.name} (${pct(s.pct)})`).join(' × ')} = {pct(path.total)}</p>
                  ))}
                </>
              ) : (
                <p className="muted">{t('p_noShares')}</p>
              )}
            </section>
            <section className="person-section">
              <h4><FileText size={13} /> {t('p_docs')}</h4>
              <ul className="person-list">
                {docs.map((d) => {
                  const flags = documentWarnings(d.type, d.issue_date, d.expiry_date, d.name_on_document, p.full_name, now);
                  return (
                    <li key={d.id}>
                      <span>{docLabel(d.type)}</span>
                      <Badge value={d.status} />
                      {flags.map((flag) => (
                        <small key={flag} className="doc-warning">
                          <AlertTriangle size={12} />
                          {documentReason({ flag, issued: d.issue_date, expiry: d.expiry_date, nameOnDocument: d.name_on_document, expectedName: p.full_name, now }, t, (x) => dateLabel(x, language))}
                        </small>
                      ))}
                    </li>
                  );
                })}
                {missing.map((type) => (
                  <li key={type}>
                    <span>{docLabel(type)}</span>
                    <span className="badge risk-medium">{t('notOnFile')}</span>
                  </li>
                ))}
              </ul>
            </section>
            <section className="person-section">
              <h4><ShieldAlert size={13} /> {t('p_screening')}</h4>
              {myHits.length ? (
                <ul className="person-list">
                  {myHits.map((h) => (
                    <li key={h.id}>
                      <span>{h.matched_name} · {t(h.list_type)} · {h.score}%</span>
                      <Badge value={h.disposition} />
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="muted">{t('p_noHits')}</p>
              )}
              <Link to="." search={{ tab: 'screening' }} className="link-button">{t('p_openScreening')}</Link>
            </section>
          </section>
        );
      })}
    </div>
  );
}
