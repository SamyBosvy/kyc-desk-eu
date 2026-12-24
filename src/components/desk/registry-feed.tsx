import { useState } from 'react';
import { Link, useNavigate } from '@tanstack/react-router';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useServerFn } from '@tanstack/react-start';
import { toast } from 'sonner';
import { Radio } from 'lucide-react';
import { useClientQuery } from '@/lib/use-client-query';
import { useI18n, dateLabel } from '@/lib/i18n';
import { localText } from '@/lib/demo-fr';
import { DEMO_EVENTS, EVENT_SCOPE, pairEvents, type RegistryEvent } from '@/lib/registry-events';
import { assessRegistryEvent, getRegistryEvents, simulateRegistryEvent, startPeriodicReview } from '@/lib/actions.functions';
import { Panel, Empty } from './primitives';

type Merchant = { id: string; reference: string; legal_name: string; status: string };

/** Registry and media events on live relationships. Each event reopens only the checks it affects. */
export function RegistryFeed({ merchants, demo }: { merchants: Merchant[]; demo: boolean }) {
  const { t, language } = useI18n();
  const qc = useQueryClient();
  const nav = useNavigate();
  const fetchEvents = useServerFn(getRegistryEvents);
  const q = useClientQuery({ queryKey: ['registry-events', demo], queryFn: async () => (demo ? DEMO_EVENTS : pairEvents(await fetchEvents())), staleTime: 30000 });
  const events = q.data ?? [];
  const [open, setOpen] = useState<string | null>(null);
  const [note, setNote] = useState('');
  const assess = useServerFn(assessRegistryEvent);
  const start = useServerFn(startPeriodicReview);
  const simulate = useServerFn(simulateRegistryEvent);
  const [sim, setSim] = useState({ merchant_id: '', type: 'director_change', detail: '' });
  const m = useMutation({
    mutationFn: async ({ ev, material }: { ev: RegistryEvent; material: boolean }) => {
      await assess({ data: { event_id: ev.id, merchant_id: ev.merchant_id, material, note } });
      if (material) return start({ data: { id: ev.merchant_id, scope: EVENT_SCOPE[ev.type], trigger: t('ev_type_' + ev.type) + ': ' + ev.detail.slice(0, 200) } });
      return null;
    },
    onSuccess: (r) => { qc.invalidateQueries({ queryKey: ['registry-events'] }); qc.invalidateQueries({ queryKey: ['desk'] }); setOpen(null); setNote(''); toast.success(t('saved')); if (r?.id) nav({ to: '/desk/cases/$id', params: { id: r.id } }); },
    onError: () => toast.error(t('ev_error')),
  });
  const simM = useMutation({ mutationFn: () => simulate({ data: sim as never }), onSuccess: () => { qc.invalidateQueries({ queryKey: ['registry-events'] }); setSim({ ...sim, detail: '' }); toast.success(t('saved')); }, onError: () => toast.error(t('ev_error')) });
  const live = merchants.filter((x) => ['approved', 'conditions'].includes(x.status));
  const name = (id: string) => merchants.find((x) => x.id === id);
  return (
    <Panel title={t('ev_title')} subtitle={t('ev_sub')}>
      {events.length === 0 ? <Empty text={t('em_events')} /> : (
        <div className="net-list">
          {events.map((ev) => (
            <div key={ev.id} className="net-row">
              <Radio size={15} />
              <div>
                <strong>{t('ev_type_' + ev.type)} · <Link to={demo ? '/cases/$id' : '/desk/cases/$id'} params={{ id: ev.merchant_id }}>{name(ev.merchant_id)?.legal_name}</Link> <small className="muted">{dateLabel(ev.at, language)}</small></strong>
                <small>{localText(ev.detail, language)}</small>
                <div className="chips">{EVENT_SCOPE[ev.type].map((s) => <span key={s} className="chip-link">{t(s)}</span>)}</div>
                {ev.assessed ? (
                  <small className={ev.assessed.material ? 'risk-high-text' : 'muted'}>{t(ev.assessed.material ? 'ev_material' : 'ev_not_material')} · {ev.assessed.by} · {localText(ev.assessed.note, language)}</small>
                ) : open === ev.id ? (
                  <div className="memo-sections mt-4">
                    <textarea aria-label={t('ev_note')} placeholder={t('ev_note')} value={note} onChange={(e) => setNote(e.target.value)} />
                    <div className="flex-actions">
                      <button className="button primary" disabled={!demo && (note.trim().length < 8 || m.isPending)} onClick={() => (demo ? toast.info(t('demoWrite')) : m.mutate({ ev, material: true }))}>{t('ev_open_review')}</button>
                      <button className="button secondary" disabled={!demo && (note.trim().length < 8 || m.isPending)} onClick={() => (demo ? toast.info(t('demoWrite')) : m.mutate({ ev, material: false }))}>{t('ev_no_action')}</button>
                    </div>
                  </div>
                ) : <button className="button secondary small mt-4" onClick={() => setOpen(ev.id)}>{t('ev_assess')}</button>}
              </div>
            </div>
          ))}
        </div>
      )}
      {!demo && live.length > 0 && (
        <details className="mt-4"><summary className="muted">{t('ev_simulate')}</summary>
          <div className="whatif-form mt-4">
            <select aria-label={t('company')} value={sim.merchant_id} onChange={(e) => setSim({ ...sim, merchant_id: e.target.value })}><option value="">{t('merchant')}</option>{live.map((x) => <option key={x.id} value={x.id}>{x.reference} · {x.legal_name}</option>)}</select>
            <select aria-label={t('ev_type')} value={sim.type} onChange={(e) => setSim({ ...sim, type: e.target.value })}>{Object.keys(EVENT_SCOPE).map((k) => <option key={k} value={k}>{t('ev_type_' + k)}</option>)}</select>
            <input aria-label={t('ev_detail')} placeholder={t('ev_detail')} value={sim.detail} onChange={(e) => setSim({ ...sim, detail: e.target.value })} />
            <button className="button secondary" disabled={!sim.merchant_id || sim.detail.length < 4 || simM.isPending} onClick={() => simM.mutate()}>{t('ev_add')}</button>
          </div>
        </details>
      )}
    </Panel>
  );
}
