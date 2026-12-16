/** Transaction type label. Types share names with rule codes ('refund'), so they get their own txt_ keys. */
export function txType(t: (k: string) => string, type: string): string {
  const k = 'txt_' + type;
  const v = t(k);
  return v === k ? type.replace(/_/g, ' ') : v;
}
