// The desk's risk model mapped onto the four groups of risk factors in the EBA ML/TF Risk Factors
// Guidelines (EBA/GL/2021/02, Guideline 2, as amended by EBA/GL/2024/01). Paragraph numbers are
// deliberately not cited here; the group names are.
export const EBA_GROUPS = [
  { key: 'eba_customer', factors: ['customer'] },
  { key: 'eba_country', factors: ['geography'] },
  { key: 'eba_product', factors: ['product', 'volume'] },
  { key: 'eba_channel', factors: [] as string[] },
] as const;

/** Delivery channel is not weighted in the model yet: shown as an indicator from the merchant's products. */
export function channelIndicator(products: string[] | null | undefined): { level: 1 | 2 | 3; key: string } {
  const p = (products ?? []).map((x) => x.toLowerCase());
  if (p.some((x) => x.includes('online') || x.includes('ecom') || x.includes('link'))) return { level: 2, key: 'eba_ch_remote' };
  if (p.length === 0) return { level: 2, key: 'eba_ch_unknown' };
  return { level: 1, key: 'eba_ch_present' };
}

export function ebaView(rows: { key: string; score: number; weight: number }[], products: string[] | null | undefined) {
  const total = rows.reduce((s, r) => s + r.weight, 0) || 1;
  return EBA_GROUPS.map((g) => {
    const rs = rows.filter((r) => (g.factors as readonly string[]).includes(r.key));
    const w = rs.reduce((s, r) => s + r.weight, 0);
    return { key: g.key, weight: Math.round((w / total) * 100), score: rs.length ? +(rs.reduce((s, r) => s + r.score * r.weight, 0) / (w || 1)).toFixed(1) : null, factors: rs.map((r) => r.key), indicator: g.key === 'eba_channel' ? channelIndicator(products) : null };
  });
}
