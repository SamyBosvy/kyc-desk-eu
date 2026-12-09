import {describe,it,expect} from 'vitest';
import {controlCountLabel} from '@/lib/control-label';
import {orderedSections} from '@/lib/report-sections';
import {errorKind} from '@/components/desk/errors';
const t=(k:string)=>({docsMissing:'{n} missing',docsToReview:'{n} to review',required:'Required'} as Record<string,string>)[k]??k;
describe('bug scan fixes',()=>{
  it('labels missing documents separately from documents to review',()=>{
    expect(controlCountLabel({key:'documents',applies:true,done:false,count:3,missing:2},t)).toBe('2 missing · 1 to review');
    expect(controlCountLabel({key:'documents',applies:true,done:false,count:10,missing:10},t)).toBe('10 missing');
    expect(controlCountLabel({key:'screening',applies:true,done:false,count:2},t)).toBe('2 to review');
    expect(controlCountLabel({key:'tax',applies:true,done:false,count:0},t)).toBe('Required');
  });
  it('orders report sections the way a reader expects and drops the typology',()=>{
    expect(orderedSections({measures:'m',typology:'typ_mule',facts:'f',diligence:'d',transactions:'x',suspicion:'s'}).map(e=>e[0])).toEqual(['facts','transactions','suspicion','diligence','measures']);
  });
  it('tells a missing case or alert from a real error',()=>{
    expect(errorKind('CASE_NOT_FOUND','/cases/x')).toBe('case');
    expect(errorKind('ALERT_NOT_FOUND','/desk/monitoring/x')).toBe('alert');
    expect(errorKind('DESK_UNAVAILABLE','/cases/x')).toBe('other');
  });
});
