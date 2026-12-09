import {describe,it,expect} from 'vitest';
import {screeningSubjects,screeningRuns} from '@/lib/screening-log';
describe('screening log',()=>{
  it('lists the company then each person with their hit results',()=>{
    const r=screeningSubjects('Acme',[{id:'p1',full_name:'Ann'},{id:'p2',full_name:'Bob'}],[{person_id:'p1',disposition:'false_positive'},{person_id:null,disposition:null}]);
    expect(r.map(x=>[x.name,x.hits,x.open,x.cleared])).toEqual([['Acme',1,1,0],['Ann',1,0,1],['Bob',0,0,0]]);
  });
  it('sorts runs newest first and ignores junk',()=>{
    expect(screeningRuns({screening_runs:[{at:'2026-11-01',subjects:1,lists:1,threshold:80,added:0},{at:'2026-12-01',subjects:1,lists:1,threshold:80,added:0},null]}).map(r=>r.at)).toEqual(['2026-12-01','2026-11-01']);
  });
});
