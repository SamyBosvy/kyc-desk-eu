import {describe,it,expect} from 'vitest';
import {RISK_LISTS,eddCountries,countryName} from '@/lib/risk-lists';
describe('high-risk country lists',()=>{
  it('dates every list and uses two-letter codes',()=>{
    for(const l of RISK_LISTS){expect(l.asOf).toMatch(/^\d{4}-\d{2}-\d{2}$/);for(const c of l.codes)expect(c).toMatch(/^[A-Z]{2}$/);}
  });
  it('EDD countries are the FATF black list plus the EU list, without the grey-only ones',()=>{
    const e=eddCountries(['ZZ']);
    expect(e).toContain('IR');expect(e).toContain('RU');expect(e).toContain('ZZ');
    expect(e).not.toContain('KW');expect(e).not.toContain('IQ');
  });
  it('names countries in the interface language',()=>{
    expect(countryName('IR','en',k=>k)).toBe('Iran');
    expect(countryName('ZZ','en',k=>k)).toBe('countryZZShort');
  });
});
