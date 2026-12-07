import { ChevronDown, ChevronUp, ChevronsUpDown } from 'lucide-react';

/** Clickable column header: first click sorts ascending, second descending. */
export function SortHeader({ label, column, sort, dir, onSort }: { label: string; column: string; sort: string; dir: string; onSort: (column: string, dir: 'asc' | 'desc') => void }) {
  const active = sort === column;
  const next = active && dir === 'asc' ? 'desc' : 'asc';
  const Icon = !active ? ChevronsUpDown : dir === 'desc' ? ChevronDown : ChevronUp;
  return (
    <th aria-sort={active ? (dir === 'desc' ? 'descending' : 'ascending') : 'none'}>
      <button type="button" className={`sort-header ${active ? 'active' : ''}`} onClick={() => onSort(column, next)}>
        {label}
        <Icon size={11} />
      </button>
    </th>
  );
}
