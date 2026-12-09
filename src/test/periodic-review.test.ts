import {describe,it,expect} from 'vitest';
import {reviewChanges} from '@/lib/periodic-review';
describe('periodic review changes',()=>{
  it('reports risk, volume and people changes since the previous decision',()=>{
    const c=reviewChanges({risk:'low',volume:20000},{risk:'medium',expected_volume:30000},[{full_name:'Ann',pep:'none'},{full_name:'Bob'}],[{full_name:'Ann',pep:'domestic'},{full_name:'Cleo'}]);
    expect(c.map(x=>x.key)).toEqual(['pr_risk','pr_volume','pr_personNew','pr_personGone','pr_pep']);
  });
  it('ignores small volume moves',()=>{expect(reviewChanges({risk:'low',volume:20000},{risk:'low',expected_volume:22000},null,[])).toEqual([]);});
});
import {approvalOverdue} from '@/lib/approval-sla';
describe('approval deadline',()=>{
  it('is late after two business days',()=>{
    expect(approvalOverdue('2026-11-24T09:00:00Z',new Date('2026-11-25T09:00:00Z'))).toBe(false);
    expect(approvalOverdue('2026-11-24T09:00:00Z',new Date('2026-12-06T09:00:00Z'))).toBe(true);
  });
});
