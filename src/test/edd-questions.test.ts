import {describe,it,expect} from 'vitest';
import {eddQuestions,eddProgress} from '@/lib/edd-questions';
describe('EDD questionnaire',()=>{
  it('adds trigger-specific questions to the four base ones',()=>{
    expect(eddQuestions([{key:'trigPep'},{key:'trigComplex'}])).toEqual(['eq_purpose','eq_wealth','eq_flows','eq_media','eq_pepRole','eq_pepWealth','eq_structure']);
  });
  it('counts an answer only with enough text and evidence',()=>{
    const q=['eq_purpose','eq_wealth'];
    const p=eddProgress(q,{eq_purpose:{text:'A long enough answer for the purpose',evidence:true},eq_wealth:{text:'A long enough answer without evidence',evidence:false}});
    expect(p).toEqual({done:1,total:2,complete:false,missing:['eq_wealth']});
  });
});
