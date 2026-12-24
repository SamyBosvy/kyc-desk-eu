import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from '@tanstack/react-router';
import { Search, FolderOpen, UserRound, Activity, CornerDownLeft, LayoutGrid } from 'lucide-react';
import { useI18n } from '@/lib/i18n';
import { globalSearch, type SearchHit } from '@/lib/global-search';

type Data = Parameters<typeof globalSearch>[1];

/** Ctrl/Cmd+K search across cases, people and alerts. */
export function CommandPalette({ data, demo, open, onClose }: { data: Data | undefined; demo: boolean; open: boolean; onClose: () => void }) {
  const { t } = useI18n();
  const navigate = useNavigate();
  const [q, setQ] = useState('');
  const [active, setActive] = useState(0);
  const input = useRef<HTMLInputElement>(null);
  const pages: SearchHit[] = useMemo(
    () => [
      { kind: 'page', id: demo ? '/' : '/desk/queue', title: t('queue'), subtitle: t('page') },
      { kind: 'page', id: demo ? '/cases' : '/desk/cases', title: t('cases'), subtitle: t('page') },
      { kind: 'page', id: demo ? '/monitoring' : '/desk/monitoring', title: t('monitoring'), subtitle: t('page') },
      { kind: 'page', id: demo ? '/approvals' : '/desk/approvals', title: t('approvals'), subtitle: t('page') },
      { kind: 'page', id: demo ? '/network' : '/desk/network', title: t('net_title'), subtitle: t('page') },
      { kind: 'page', id: demo ? '/dashboard' : '/desk/dashboard', title: t('dashboard'), subtitle: t('page') },
      { kind: 'page', id: demo ? '/quality' : '/desk/quality', title: t('q_title'), subtitle: t('page') },
      { kind: 'page', id: demo ? '/settings' : '/desk/settings', title: t('settings'), subtitle: t('page') },
      ...(demo ? [{ kind: 'page' as const, id: '/about', title: t('aboutTitle'), subtitle: t('page') }] : []),
    ],
    [demo, t],
  );
  const hits = useMemo(() => (data ? globalSearch(q, data, pages, (r) => t(r)) : pages), [q, data, pages, t]);
  useEffect(() => {
    if (open) {
      setQ('');
      setActive(0);
      setTimeout(() => input.current?.focus(), 0);
    }
  }, [open]);
  useEffect(() => setActive(0), [q]);
  if (!open) return null;
  const go = (h: SearchHit) => {
    onClose();
    if (h.kind === 'page') navigate({ to: h.id });
    else if (h.kind === 'alert') navigate({ to: demo ? '/monitoring/$id' : '/desk/monitoring/$id', params: { id: h.id } });
    else navigate({ to: demo ? '/cases/$id' : '/desk/cases/$id', params: { id: h.caseId ?? h.id }, search: h.kind === 'person' ? { tab: 'people' } : {} });
  };
  const icon = { page: LayoutGrid, case: FolderOpen, person: UserRound, alert: Activity };
  return (
    <div className="modal-backdrop palette-backdrop" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <section role="dialog" aria-modal="true" aria-label={t('globalSearch')} className="palette">
        <div className="palette-input">
          <Search size={16} />
          <input
            ref={input}
            value={q}
            placeholder={t('globalSearchHint')}
            aria-label={t('globalSearch')}
            onChange={(e) => setQ(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Escape') onClose();
              else if (e.key === 'ArrowDown') { e.preventDefault(); setActive((a) => Math.min(a + 1, hits.length - 1)); }
              else if (e.key === 'ArrowUp') { e.preventDefault(); setActive((a) => Math.max(a - 1, 0)); }
              else if (e.key === 'Enter' && hits[active]) go(hits[active]!);
            }}
          />
          <kbd>Esc</kbd>
        </div>
        <ul className="palette-results" role="listbox">
          {hits.length === 0 && <li className="muted palette-empty">{t('paletteEmpty')}</li>}
          {hits.map((h, i) => {
            const Icon = icon[h.kind];
            return (
              <li key={h.kind + h.id} role="option" aria-selected={i === active}>
                <button type="button" className={i === active ? 'active' : ''} onMouseEnter={() => setActive(i)} onClick={() => go(h)}>
                  <Icon size={15} />
                  <span>
                    <strong>{h.title}</strong>
                    {h.kind !== 'page' && <small>{h.subtitle}</small>}
                  </span>
                  <em>{t('kind_' + h.kind)}</em>
                  {i === active && <CornerDownLeft size={13} />}
                </button>
              </li>
            );
          })}
        </ul>
      </section>
    </div>
  );
}
