export type MemoRow = { id: string; sections: unknown; author_id: string | null; ai_used: boolean | null };

const savedAt = (m: MemoRow) => String(((m.sections ?? {}) as Record<string, unknown>)['_saved_at'] ?? '');

/** Memo versions, oldest first. Each save adds a version; rows without a save date are the original. */
export function memoVersions(rows: MemoRow[]): MemoRow[] {
  return [...rows].sort((a, b) => savedAt(a).localeCompare(savedAt(b)));
}

export function latestMemo(rows: MemoRow[]): Record<string, string> {
  const v = memoVersions(rows);
  const last = v[v.length - 1];
  return Object.fromEntries(Object.entries((last?.sections ?? {}) as Record<string, string>).filter(([k]) => !k.startsWith('_')));
}

export function versionDate(m: MemoRow): string | null {
  return savedAt(m) || null;
}

/** Sections whose text differs from the previous version. */
export function changedSections(prev: MemoRow | undefined, cur: MemoRow): string[] {
  const a = (prev?.sections ?? {}) as Record<string, string>;
  const b = (cur.sections ?? {}) as Record<string, string>;
  return Object.keys(b).filter((k) => !k.startsWith('_') && (a[k] ?? '') !== (b[k] ?? ''));
}
