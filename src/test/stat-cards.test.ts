import {describe,it,expect} from 'vitest';
import {alertCards,dashboardCards} from '@/lib/stat-cards';
import {sortAlerts} from '@/lib/sorting';
const now=new Date('2026-12-06T09:00:00Z');
describe('stat cards',()=>{
  it('counts open, overdue, high-score alerts and their average age',()=>{
    const a=[{status:'open',created_at:'2026-12-01T00:00:00Z',sla_due:'2026-12-03T00:00:00Z',score:90},{status:'review',created_at:'2026-12-05T09:00:00Z',sla_due:'2026-12-10T00:00:00Z',score:50},{status:'closed',created_at:'2026-11-01T00:00:00Z',sla_due:'2026-11-03T00:00:00Z',score:95}];
    const c=Object.fromEntries(alertCards(a,now).map(x=>[x.key,x.value]));
    expect(c).toEqual({openAlerts:2,as_overdue:1,as_high:1,as_age:3});
  });
  it('dashboard cards count live relationships and show SLA',()=>{
    const m=[{status:'approved',created_at:'2026-11-01',sla_due:'2026-11-05',risk:'low'},{status:'conditions',created_at:'2026-11-01',sla_due:'2026-11-05',risk:'low'},{status:'review',created_at:'2026-12-05',sla_due:'2026-12-09',risk:'high'}];
    const c=Object.fromEntries(dashboardCards(m,[],75,now).map(x=>[x.key,x.value]));
    expect(c).toEqual({ds_live:2,activeCases:1,openAlerts:0,ds_sla:'75%'});
  });
  it('finished alerts sort below open ones by deadline',()=>{
    const rows=[{reference:'A1',rule:'x',score:1,status:'closed',sla_due:'2026-11-01',analyst_name:''},{reference:'A2',rule:'x',score:1,status:'open',sla_due:'2026-12-10',analyst_name:''}];
    expect(sortAlerts(rows,'deadline','asc',()=>'').map(r=>r.reference)).toEqual(['A2','A1']);
  });
});
import {skeletonKind} from '@/components/desk/skeleton';
describe('loading placeholder',()=>{
  it('matches the page that is loading',()=>{
    expect(skeletonKind('/cases/abc')).toBe('detail');
    expect(skeletonKind('/desk/monitoring/abc')).toBe('detail');
    expect(skeletonKind('/network')).toBe('network');
    expect(skeletonKind('/desk/dashboard')).toBe('dashboard');
    expect(skeletonKind('/cases')).toBe('list');
  });
});
import {dueItems} from '@/lib/trends';
import {relationshipStart} from '@/lib/tx-tools';
describe('ongoing due diligence',()=>{
  it('lists reviews, condition follow-ups and expiring IDs on live relationships, overdue first',()=>{
    const ms=[{id:'a',legal_name:'A',reference:'R1',status:'approved',risk:'low',facts:{}},{id:'b',legal_name:'B',reference:'R2',status:'conditions',risk:'medium',facts:{conditions:{follow_up_on:'2026-12-04',expires_on:'2027-06-30'}}},{id:'c',legal_name:'C',reference:'R3',status:'review',risk:'high',facts:{}}];
    const docs=[{merchant_id:'a',type:'id',expiry_date:'2027-01-20',person_id:'p1'},{merchant_id:'c',type:'id',expiry_date:'2027-01-01',person_id:'p2'}];
    const r=dueItems(ms,[{merchant_id:'a',next_review:'2029-11-25'}],docs,[{id:'p1',full_name:'Ann'}],new Date('2026-12-06T09:00:00Z'));
    expect(r.overdue.map(i=>i.kind)).toEqual(['followUp']);
    expect(r.soon.map(i=>[i.kind,i.detail])).toEqual([['idExpiry','Ann']]);
  });
  it('uses the relationship start date when there is one',()=>{
    expect(relationshipStart({created_at:'2026-11-19',facts:{relationship_established_at:'2026-08-24'}})).toBe('2026-08-24');
    expect(relationshipStart({created_at:'2026-11-19'})).toBe('2026-11-19');
  });
});
import {reviewPlan,openReviews} from '@/lib/trends';
describe('event-driven reviews',()=>{
  const ms=[{id:'a',legal_name:'A',reference:'R1',status:'approved',risk:'low',facts:{}},{id:'r',legal_name:'A',reference:'R9',status:'review',risk:'high',sla_due:'2026-12-07T17:00:00Z',facts:{previous_case_id:'a'}}];
  it('finds the open review case of a live relationship',()=>{expect(openReviews(ms).get('a')?.reference).toBe('R9');});
  it('shows the review in progress instead of the cycle date',()=>{
    const r=dueItems(ms,[{merchant_id:'a',next_review:'2029-11-25'}],[],[],new Date('2026-12-06T09:00:00Z'));
    expect(r.soon.map(i=>[i.kind,i.detail,i.caseId])).toEqual([['reviewOpen','R9','r']]);
    expect(reviewPlan(ms,[{merchant_id:'a',next_review:'2029-11-25'}],new Date('2026-12-06T09:00:00Z')).months).toEqual([]);
  });
});
