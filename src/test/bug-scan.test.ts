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
import {sharedPeople} from '@/lib/tx-tools';
import {pickLanguage,tidyPercent} from '@/lib/pdf-text';
describe('network and PDF fixes',()=>{
  it('does not link a company to its own review case',()=>{
    const p=(id:string,m:string)=>({id,merchant_id:m,full_name:'Leon Brumere',date_of_birth:'1979-08-25'});
    const company=(m:string)=>({a:'co1',a2:'co1',b:'co2'} as Record<string,string>)[m]!;
    expect(sharedPeople([p('1','a'),p('2','a2')],company)).toHaveLength(0);
    const r=sharedPeople([p('1','a'),p('2','a2'),p('3','b')],company);
    expect(r[0]!.entries.map(e=>e.merchant_id)).toEqual(['a','b']);
  });
  it('keeps one language of a bilingual note and tidies percentages',()=>{
    expect(pickLanguage('Evidence reviewed / Pièce examinée','fr')).toBe('Pièce examinée');
    expect(pickLanguage('Evidence reviewed / Pièce examinée','en')).toBe('Evidence reviewed');
    expect(pickLanguage('No slash here','en')).toBe('No slash here');
    expect(tidyPercent('A (100%) x B (60%) = 60.00%')).toBe('A (100%) x B (60%) = 60%');
  });
});
import {sortCases} from '@/lib/sorting';
import {deskNotifications} from '@/lib/notifications';
describe('sorting and bell',()=>{
  it('keeps decided cases below open ones by deadline',()=>{
    const r=(reference:string,status:string,sla_due:string)=>({reference,status,sla_due,legal_name:reference,risk:'low',country:'FR',analyst_name:'',facts:{}});
    expect(sortCases([r('A','approved','2026-11-01'),r('B','review','2026-12-09')],'deadline','asc').map(x=>x.reference)).toEqual(['B','A']);
  });
  it('names the reports waiting and flags condition breaches',()=>{
    const m=(id:string,status:string,extra:object={})=>({id,legal_name:id.toUpperCase(),status,sla_due:'2027-01-10T00:00:00Z',edd_required:false,facts:{},...extra});
    const data={merchants:[m('a','approval'),m('f','approved'),m('s','conditions',{facts:{conditions:{volume_cap:0,restrictions:'',expires_on:'2027-06-30',follow_up_on:'2026-12-04'}}})],alerts:[],hits:[],reports:[{status:'submitted',merchant_id:'f'}]};
    const n=deskNotifications(data as never,new Date('2026-12-06T09:00:00Z'));
    expect(n.find(x=>x.key==='approvals')?.names).toEqual(['A','F']);
    expect(n.find(x=>x.key==='conditions')?.names).toEqual(['S']);
  });
});
import {localText} from '@/lib/demo-fr';
import {en} from '@/locales/en';
import {fr} from '@/locales/fr';
describe('French text',()=>{
  it('uses the French version of demo text and one half of bilingual notes',()=>{
    expect(localText('Domestic PEP: regional tourism board member since 2021.','fr')).toBe('PPE nationale\u202f: membre du comité régional du tourisme depuis 2021.');
    expect(localText('Domestic PEP: regional tourism board member since 2021.','en')).toBe('Domestic PEP: regional tourism board member since 2021.');
    expect(localText('Same identity / Identité concordante','fr')).toBe('Identité concordante');
    expect(localText('Typed by a user','fr')).toBe('Typed by a user');
  });
  it('French strings use a narrow space before : ; ? !',()=>{
    const bad=Object.entries(fr as Record<string,string>).filter(([,v])=>typeof v==='string'&&/\S [:;?!](\s|$)/.test(v)).map(([k])=>k);
    expect(bad).toEqual([]);
    expect(Object.keys(en).length).toBe(Object.keys(fr).length);
  });
});

describe('106 Fernquay report in French', () => {
  it('translates every section of the ALT-2026-007 draft', async () => {
    const { localText } = await import('@/lib/demo-fr');
    const en = {
      facts: 'Fernquay Studio (Ireland, design services) went live on 7 September 2026.',
      measures: 'Payout hold and enhanced monitoring recommended until the AML officer decides. Training only: no real report is filed and the merchant is not told (CMF art. L. 561-18).',
      transactions: '25 card payments (EUR 15,750) on 15-16 November 2026 and 3 refunds (EUR 1,200) on 17 November 2026: see the operations table.',
    };
    expect(localText(en.measures, 'fr')).toMatch(/^Blocage des reversements/);
    expect(localText(en.transactions, 'fr')).toContain(' : voir le tableau');
    expect(localText(en.measures, 'en')).toBe(en.measures);
  });
});
