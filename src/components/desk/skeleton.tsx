/** Placeholder shown while a page's data loads, shaped like a heading, stat cards and a table. */
export function PageSkeleton() {
  return (
    <div className="skeleton-page" aria-busy="true" aria-live="polite">
      <span className="sk sk-eyebrow" />
      <span className="sk sk-title" />
      <div className="sk-cards">{[0, 1, 2, 3].map((i) => <span key={i} className="sk sk-card" />)}</div>
      <div className="sk-table">{[0, 1, 2, 3, 4, 5].map((i) => <span key={i} className="sk sk-row" />)}</div>
    </div>
  );
}
