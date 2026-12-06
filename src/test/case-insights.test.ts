import {describe, expect, it} from 'vitest';
import {ownershipAnalysis, riskBreakdown, forcedHighReasons, eddTriggers, taxFindings} from '@/lib/case-insights';

const link = (owner: string, owned: string, shares: number, person = false, country = 'NL') => ({owner_name: owner, owned_name: owned, shares, voting_rights: shares, person_id: person ? 'p' : null, control_type: 'shares', owner_country: country, nominee: false});

describe('ownership analysis', () => {
  const links = [link('Local', 'Target', 60), link('Foreign', 'Local', 100, false, 'LU'), link('Family', 'Foreign', 100), link('Femke', 'Family', 100, true), link('Joost', 'Target', 40, true)];
  const r = ownershipAnalysis('Target', 'NL', links, 25);
  it('multiplies through every layer and shows the path top-down', () => {
    const femke = r.ubos.find(u => u.name === 'Femke')!;
    expect(femke.shares).toBe(60);
    expect(femke.paths[0]!.steps.map(s => s.name)).toEqual(['Femke', 'Family', 'Foreign', 'Local']);
    expect(femke.qualifies).toBe(true);
  });
  it('flags complex structures with reasons', () => {
    expect(r.layers).toBe(4);
    expect(r.complex).toBe(true);
    expect(r.reasons.map(x => x.key)).toEqual(['complexLayers', 'complexForeign']);
    expect(r.reasons[1]!.detail).toBe('Foreign (LU)');
  });
  it('adds up several paths and applies the threshold', () => {
    const two = ownershipAnalysis('T', 'FR', [link('A', 'T', 50, false, 'FR'), link('B', 'T', 50, false, 'FR'), link('Ana', 'A', 30, true, 'FR'), link('Ana', 'B', 20, true, 'FR')], 25);
    expect(two.ubos[0]!.shares).toBe(25);
    expect(two.ubos[0]!.qualifies).toBe(true);
    expect(two.complex).toBe(false);
  });
});

describe('risk, EDD and tax', () => {
  it('computes the weighted score', () => {
    const r = riskBreakdown({customer: 3, geography: 1, product: 1, volume: 3}, {customer: 35, geography: 25, product: 20, volume: 20});
    expect(r.score).toBe(2.1);
    expect(r.modelBand).toBe('medium');
  });
  const persons = [{full_name: 'Ana', pep: 'domestic', nationality: 'FR', residence: 'FR'}];
  const merchant = {country: 'FR', mcc: '5933', sector: 'cash', expected_volume: 300000};
  const settings = {high_risk_countries: ['ZZ'], high_risk_mcc: ['5933'], sector_norms: {cash: 75000}, volume_edd_multiple: 3};
  it('explains forced High', () => {
    expect(forcedHighReasons(persons, [], merchant, [], false, settings).map(x => x.key)).toEqual(['forcedPep']);
  });
  it('lists every EDD trigger with its reason', () => {
    expect(eddTriggers(persons, merchant, [], false, false, settings).map(x => x.key)).toEqual(['trigPep', 'trigMcc', 'trigVolume', 'trigFunds']);
  });
  it('lists US indicia with values and checks the TIN format only', () => {
    const t = taxFindings({tax_residence: 'FR', us_phone: true, phone: '+1 202-555-0148', us_mailing_address: '17 Lane, US', address_country: 'US', tins: 'SYN-FR-000000018'});
    expect(t.indicia.map(i => i.key)).toEqual(['indUsPhone', 'indUsAddress']);
    expect(t.tinOk).toBe(false);
    expect(taxFindings({tax_residence: 'FR', tins: '123456789'}).tinOk).toBe(true);
  });
});
