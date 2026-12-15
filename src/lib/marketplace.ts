// Marketplace / payment-facilitator merchants: the platform onboards its own sub-merchants and receives
// bulk settlement. DNB's good practices for payment institutions ask for sampled CDD of sub-merchants
// and monitoring that can see through bulk-settled flows.
export type SubMerchant = { name: string; country: string; mcc: string; monthly_volume: number; onboarded: string; cdd: 'verified' | 'pending' | 'missing_ubo'; sampled?: boolean; sample_result?: 'pass' | 'fail' };
export type Marketplace = { model: string; settlement: string; sub_merchants: SubMerchant[] };

export function marketplaceReview(mp: Marketplace, declaredVolume: number, highRiskCountries: string[]) {
  const subs = mp.sub_merchants;
  const total = subs.reduce((s, x) => s + x.monthly_volume, 0);
  const sorted = [...subs].sort((a, b) => b.monthly_volume - a.monthly_volume);
  const median = sorted.length ? sorted[Math.floor(sorted.length / 2)]!.monthly_volume : 0;
  const flags = subs.map((s) => {
    const f: string[] = [];
    if (s.cdd !== 'verified') f.push('mp_f_' + s.cdd);
    if (highRiskCountries.includes(s.country)) f.push('mp_f_country');
    if (median && s.monthly_volume > median * 4) f.push('mp_f_outlier');
    if (s.mcc !== subs[0]!.mcc && !['5942', '5932'].includes(s.mcc)) f.push('mp_f_mcc');
    return { ...s, flags: f };
  });
  const sampled = subs.filter((s) => s.sampled);
  return {
    total, share: declaredVolume ? Math.round((total / declaredVolume) * 100) : null,
    top: sorted[0] ? { name: sorted[0].name, share: total ? Math.round((sorted[0].monthly_volume / total) * 100) : 0 } : null,
    rows: flags,
    sampled: sampled.length, sampleFails: sampled.filter((s) => s.sample_result === 'fail').length,
    sampleRate: subs.length ? Math.round((sampled.length / subs.length) * 100) : 0,
    /** Risk-based sample to take next: every flagged sub-merchant not yet sampled. */
    nextSample: flags.filter((s) => !s.sampled && s.flags.length).map((s) => s.name),
  };
}
