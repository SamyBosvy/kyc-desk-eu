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
import {conditionBreaches} from '@/lib/attention';
describe('condition breaches',()=>{
  it('flags a live relationship over its cap or past its follow-up',()=>{
    const m=(id:string,c:object)=>({id,legal_name:id,status:'conditions',sla_due:'2026-11-01',edd_required:false,facts:{conditions:c}});
    const tx=(merchant_id:string,amount:number)=>({id:merchant_id+amount,merchant_id,amount,occurred_at:'2026-12-02T10:00:00Z',type:'card_payment',payer_country:'ES',card_fingerprint:'x',channel:'online'});
    const r=conditionBreaches([m('cap',{volume_cap:1000,restrictions:'',expires_on:'2027-06-30',follow_up_on:'2027-01-10'}),m('ok',{volume_cap:5000,restrictions:'',expires_on:'2027-06-30',follow_up_on:'2027-01-10'}),m('late',{volume_cap:0,restrictions:'',expires_on:'2027-06-30',follow_up_on:'2026-12-04'})],[tx('cap',1500),tx('ok',1500)],'2026-12-06');
    expect(r.map(x=>x.id)).toEqual(['cap','late']);
  });
});
