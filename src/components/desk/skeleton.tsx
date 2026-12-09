import { useRouterState } from '@tanstack/react-router';

/** Which placeholder fits a path: a case or alert file, the network map, the dashboard, or a list. */
export function skeletonKind(path: string): 'detail' | 'network' | 'dashboard' | 'settings' | 'list' {
  if (/\/(cases|monitoring)\/[^/]+$/.test(path)) return 'detail';
  if (path.endsWith('/network')) return 'network';
  if (path.endsWith('/dashboard')) return 'dashboard';
  if (path.endsWith('/settings')) return 'settings';
  return 'list';
}

const Rows = ({ n, cls = 'sk-row' }: { n: number; cls?: string }) => <>{Array.from({ length: n }, (_, i) => <span key={i} className={`sk ${cls}`} />)}</>;

/** Placeholder shown while a page's data loads, shaped like the page that is coming. */
export function PageSkeleton() {
  const path = useRouterState({ select: (s) => s.location.pathname });
  const kind = skeletonKind(path);
  return (
    <div className={`skeleton-page sk-${kind}`} aria-busy="true" aria-live="polite">
      {kind === 'detail' ? (
        <>
          <span className="sk sk-eyebrow" />
          <div className="sk-head"><span className="sk sk-avatar" /><span className="sk sk-title" /></div>
          <span className="sk sk-strip" />
          <div className="sk-tabs"><Rows n={8} cls="sk-tab" /></div>
          <div className="sk-two"><div className="sk-col"><Rows n={5} /></div><div className="sk-col"><Rows n={7} cls="sk-line" /></div></div>
        </>
      ) : (
        <>
          <span className="sk sk-eyebrow" />
          <span className="sk sk-title" />
          {kind !== 'settings' && kind !== 'network' && <div className="sk-cards"><Rows n={4} cls="sk-card" /></div>}
          {kind === 'network' && <span className="sk sk-map" />}
          {kind === 'dashboard' && <div className="sk-two"><span className="sk sk-panel" /><span className="sk sk-panel" /></div>}
          {kind === 'settings' && <div className="sk-two"><span className="sk sk-panel" /><span className="sk sk-panel" /></div>}
          {(kind === 'list' || kind === 'network') && <div className="sk-table"><Rows n={6} /></div>}
        </>
      )}
    </div>
  );
}
