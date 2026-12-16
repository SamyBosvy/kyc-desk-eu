import { marketplaceReview, type Marketplace } from './marketplace';
import {checkEntityTin} from './compliance';

// Pure helpers behind the Ownership, Screening, EDD, Tax and Risk tabs.
// Everything shown in those tabs is derived from the case data here, so the
// screen always explains *why* (path, trigger, indicium, forced rule).

export type LinkRow = {owner_name: string; owned_name: string; shares: number; voting_rights: number; person_id: string | null; control_type: string; owner_country?: string | null; nominee?: boolean | null};
export type PathStep = {name: string; pct: number};
export type UboResult = {name: string; shares: number; votes: number; paths: {steps: PathStep[]; total: number}[]; qualifies: boolean; control: boolean};

export function ownershipAnalysis(entity: string, entityCountry: string, links: LinkRow[], threshold: number) {
  const ubos = new Map<string, UboResult>();
  let maxLayers = 0;
  const foreign = new Set<string>();
  function walk(node: string, shares: number, votes: number, steps: PathStep[], seen: Set<string>) {
    if (seen.has(node)) return;
    const next = new Set(seen).add(node);
    for (const l of links.filter(x => x.owned_name === node)) {
      const s = (shares * Number(l.shares)) / 100;
      const v = (votes * Number(l.voting_rights)) / 100;
      const trail = [{name: l.owner_name, pct: Number(l.shares)}, ...steps];
      if (l.person_id) {
        maxLayers = Math.max(maxLayers, trail.length);
        const u = ubos.get(l.owner_name) ?? {name: l.owner_name, shares: 0, votes: 0, paths: [], qualifies: false, control: false};
        u.shares += s;
        u.votes += v;
        u.paths.push({steps: trail, total: s});
        u.control ||= l.control_type === 'other';
        ubos.set(l.owner_name, u);
      } else {
        if (l.owner_country && l.owner_country !== entityCountry) foreign.add(`${l.owner_name} (${l.owner_country})`);
        walk(l.owner_name, s, v, trail, next);
      }
    }
  }
  walk(entity, 100, 100, [], new Set());
  const list = [...ubos.values()].map(u => ({...u, qualifies: u.shares >= threshold || u.votes >= threshold || u.control}));
  const nominee = links.some(l => !!l.nominee);
  const reasons: {key: string; detail: string}[] = [];
  if (maxLayers >= 3) reasons.push({key: 'complexLayers', detail: String(maxLayers)});
  for (const f of foreign) reasons.push({key: 'complexForeign', detail: f});
  if (nominee) reasons.push({key: 'complexNominee', detail: ''});
  return {ubos: list, layers: maxLayers, complex: reasons.length > 0, reasons};
}

export type Settings = {ubo_threshold?: number | string | null; high_risk_countries?: string[] | null; high_risk_mcc?: string[] | null; risk_weights?: Record<string, number> | null; sector_norms?: Record<string, number> | null; volume_edd_multiple?: number | string | null};
export const DEFAULT_WEIGHTS = {customer: 35, geography: 25, product: 20, volume: 20};

export function riskBreakdown(factors: Record<string, number>, weights: Record<string, number> = DEFAULT_WEIGHTS) {
  const keys = ['customer', 'geography', 'product', 'volume'];
  const total = keys.reduce((n, k) => n + (weights[k] ?? 0), 0) || 1;
  const rows = keys.map(k => ({key: k, score: factors[k] ?? 1, weight: weights[k] ?? 0}));
  const score = rows.reduce((n, r) => n + r.score * r.weight, 0) / total;
  const modelBand = score >= 2.3 ? 'high' : score >= 1.6 ? 'medium' : 'low';
  return {rows, score: Math.round(score * 100) / 100, modelBand};
}

type Person = {full_name: string; pep: string; nationality: string; residence: string};
type Hit = {disposition: string; list_type: string};
type Merchant = {country: string; mcc: string; sector: string; expected_volume: number | string; facts?: unknown};

/** Marketplace merchants: flags found on their sub-merchants (lib/marketplace.ts) feed the risk and EDD rules. */
function marketplaceFlags(merchant: Merchant, s: Settings) {
  const mp = (merchant.facts as Record<string, unknown> | null | undefined)?.['marketplace'] as Marketplace | undefined;
  if (!mp?.sub_merchants?.length) return null;
  const r = marketplaceReview(mp, Number(merchant.expected_volume), s.high_risk_countries ?? []);
  return { countries: r.rows.filter((x) => x.flags.includes('mp_f_country')).map((x) => x.name), missingUbo: r.rows.filter((x) => x.cdd === 'missing_ubo').map((x) => x.name), share: r.share };
}

export function forcedHighReasons(persons: Person[], hits: Hit[], merchant: Merchant, links: LinkRow[], complexUnresolved: boolean, s: Settings) {
  const out: {key: string; detail: string}[] = [];
  const peps = persons.filter(p => p.pep && p.pep !== 'none');
  if (peps.length || hits.some(h => h.disposition === 'true_match' && h.list_type === 'pep')) out.push({key: 'forcedPep', detail: peps.map(p => p.full_name).join(', ')});
  const hr = new Set(s.high_risk_countries ?? []);
  const countries = [merchant.country, ...persons.flatMap(p => [p.nationality, p.residence]), ...links.map(l => l.owner_country ?? '')].filter(c => c && hr.has(c));
  if (countries.length) out.push({key: 'forcedCountry', detail: [...new Set(countries)].join(', ')});
  if (complexUnresolved) out.push({key: 'forcedComplex', detail: ''});
  const mp = marketplaceFlags(merchant, s);
  if (mp?.countries.length) out.push({key: 'forcedSubMerchant', detail: mp.countries.join(', ')});
  return out;
}

export function eddTriggers(persons: Person[], merchant: Merchant, links: LinkRow[], complex: boolean, sourceOfFunds: boolean, s: Settings) {
  const out: {key: string; detail: string}[] = [];
  const peps = persons.filter(p => p.pep && p.pep !== 'none');
  if (peps.length) out.push({key: 'trigPep', detail: peps.map(p => p.full_name).join(', ')});
  const hr = new Set(s.high_risk_countries ?? []);
  const c = [merchant.country, ...persons.flatMap(p => [p.nationality, p.residence]), ...links.map(l => l.owner_country ?? '')].filter(x => x && hr.has(x));
  if (c.length) out.push({key: 'trigCountry', detail: [...new Set(c)].join(', ')});
  if (complex) out.push({key: 'trigComplex', detail: ''});
  if ((s.high_risk_mcc ?? []).includes(String(merchant.mcc))) out.push({key: 'trigMcc', detail: String(merchant.mcc)});
  const norm = s.sector_norms?.[merchant.sector];
  const mult = Number(s.volume_edd_multiple ?? 3);
  if (norm && Number(merchant.expected_volume) > norm * mult) out.push({key: 'trigVolume', detail: `${Number(merchant.expected_volume)} > ${mult} × ${norm}`});
  if (!sourceOfFunds) out.push({key: 'trigFunds', detail: ''});
  const mp = marketplaceFlags(merchant, s);
  if (mp && (mp.countries.length || mp.missingUbo.length || (mp.share ?? 0) > 100 * mult)) out.push({key: 'trigMarketplace', detail: [...mp.countries, ...mp.missingUbo].join(', ') + (mp.share != null ? ` · ${mp.share}%` : '')});
  return out;
}

export function taxFindings(facts: Record<string, unknown>) {
  const residence = String(facts['tax_residence'] ?? '');
  const out: {key: string; detail: string}[] = [];
  if (facts['us_phone']) out.push({key: 'indUsPhone', detail: String(facts['phone'] ?? '')});
  if (facts['us_mailing_address']) out.push({key: 'indUsAddress', detail: String(facts['us_mailing_address'])});
  if (facts['us_birth']) out.push({key: 'indUsBirth', detail: ''});
  const addr = String(facts['address_country'] ?? '');
  if (addr && residence && addr !== residence && addr !== 'US') out.push({key: 'indAddressCountry', detail: `${addr} ≠ ${residence}`});
  const tin = String(facts['tins'] ?? '');
  const tinOk = tin ? checkEntityTin(residence, tin) : null;
  return {residence, tin, tinOk, indicia: out};
}
