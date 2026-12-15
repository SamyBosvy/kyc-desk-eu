import {createServerFn} from '@tanstack/react-start';
import {createClient} from '@supabase/supabase-js';
import {z} from 'zod';
import {requireSupabaseAuth} from '@/integrations/supabase/auth-middleware';
import type {Database} from '@/integrations/supabase/types';
const DEMO='00000000-0000-4000-8000-000000000001';
const PRIVATE='00000000-0000-4000-8000-000000000002';
function publicClient(){const key=process.env['SUPABASE_PUBLISHABLE_KEY']!;return createClient<Database>(process.env['SUPABASE_URL']!,key,{auth:{persistSession:false,autoRefreshToken:false},global:{fetch:(input,init)=>{const headers=new Headers(init?.headers);if(headers.get('Authorization')===`Bearer ${key}`)headers.delete('Authorization');headers.set('apikey',key);return fetch(input,{...init,headers});}}});}
async function readDesk(client:ReturnType<typeof publicClient>,workspace:string){
 const {data:merchants,error}=await client.from('merchants').select('*').eq('workspace_id',workspace).is('deleted_at',null).order('sla_due').limit(500);if(error)throw new Error(error.message);
 const ids=(merchants??[]).map(m=>m.id);
 const {data:alerts,error:alertError}=await client.from('alerts').select('*').in('merchant_id',ids).order('sla_due').limit(500);if(alertError)throw new Error(alertError.message);
 const {data:audit,error:auditError}=await client.from('audit_events').select('*').eq('workspace_id',workspace).order('created_at',{ascending:false}).limit(8);if(auditError)throw new Error(auditError.message);
 const {data:rules}=await client.from('monitoring_rules').select('*').eq('workspace_id',workspace);
 const [{data:decisions,error:decisionError},{data:hits,error:hitError},{data:reports,error:reportError}]=await Promise.all([client.from('decisions').select('*').in('merchant_id',ids).limit(500),client.from('screening_hits').select('*').in('merchant_id',ids).limit(500),client.from('report_drafts').select('*').in('merchant_id',ids).limit(500)]);if(decisionError||hitError||reportError)throw new Error('EXPORT_UNAVAILABLE');const [{data:documents},{data:persons},{data:links},{data:risk},{data:memos}]=await Promise.all([client.from('documents').select('merchant_id,status,type,issue_date,expiry_date,name_on_document,person_id').in('merchant_id',ids).limit(2000),client.from('persons').select('id,merchant_id,full_name,roles,date_of_birth,nationality').in('merchant_id',ids).limit(2000),client.from('ownership_links').select('id,merchant_id').in('merchant_id',ids).limit(2000),client.from('risk_assessments').select('id,merchant_id,band,next_review').in('merchant_id',ids).limit(2000),client.from('memos').select('id,merchant_id,ai_used').in('merchant_id',ids).limit(2000)]);return {merchants:merchants??[],alerts:alerts??[],audit:audit??[],rules:rules??[],decisions:decisions??[],hits:hits??[],reports:reports??[],documents:documents??[],persons:persons??[],links:links??[],risk:risk??[],memos:memos??[]};
}
export const getDemoDesk=createServerFn({method:'GET'}).handler(()=>readDesk(publicClient(),DEMO));
export const getPrivateDesk=createServerFn({method:'GET'}).middleware([requireSupabaseAuth]).handler(({context})=>readDesk(context.supabase,PRIVATE));
const idSchema=z.object({id:z.string().uuid()});
async function readCase(client:ReturnType<typeof publicClient>,id:string){
 const {data:merchant,error}=await client.from('merchants').select('*').eq('id',id).single();if(error||!merchant)throw new Error('CASE_NOT_FOUND');
 const [documents,persons,links,hits,risk,memo]=await Promise.all([client.from('documents').select('*').eq('merchant_id',id),client.from('persons').select('*').eq('merchant_id',id),client.from('ownership_links').select('*').eq('merchant_id',id),client.from('screening_hits').select('*').eq('merchant_id',id),client.from('risk_assessments').select('*').eq('merchant_id',id),client.from('memos').select('*').eq('merchant_id',id)]);
 const [audit,alerts,decisions]=await Promise.all([client.from('audit_events').select('*').eq('merchant_id',id).order('created_at',{ascending:false}).limit(100),client.from('alerts').select('*').eq('merchant_id',id),client.from('decisions').select('*').eq('merchant_id',id)]);
 for(const response of [documents,persons,links,hits,risk,memo,audit,alerts,decisions])if(response.error)throw new Error(response.error.message);
 const {data:settings}=await client.from('workspace_settings').select('*').eq('workspace_id',merchant.workspace_id).maybeSingle();
 return {merchant,settings:settings??null,documents:documents.data??[],persons:persons.data??[],links:links.data??[],hits:hits.data??[],risk:risk.data??[],memo:memo.data??[],authors:await (async()=>{const ids=[...new Set((memo.data??[]).map(x=>x.author_id).filter((x):x is string=>!!x))];if(!ids.length)return [] as {id:string;display_name:string}[];const {data:a}=await client.from('profiles').select('id,display_name').in('id',ids);return (a??[]) as {id:string;display_name:string}[];})(),audit:audit.data??[],alerts:alerts.data??[],decisions:decisions.data??[]};
}
export const getDemoCase=createServerFn({method:'GET'}).inputValidator(idSchema).handler(({data})=>readCase(publicClient(),data.id));
export const getPrivateCase=createServerFn({method:'GET'}).middleware([requireSupabaseAuth]).inputValidator(idSchema).handler(({context,data})=>readCase(context.supabase,data.id));
async function readAlert(client:ReturnType<typeof publicClient>,id:string){
 const {data:alert,error}=await client.from('alerts').select('*').eq('id',id).single();if(error||!alert)throw new Error('ALERT_NOT_FOUND');
 const {data:merchant}=await client.from('merchants').select('*').eq('id',alert.merchant_id).single();
 const {data:linked,error:linkError}=await client.from('alert_transactions').select('transactions(*)').eq('alert_id',id).limit(250);if(linkError)throw new Error(linkError.message);const transactions=(linked??[]).map(l=>l.transactions).filter(t=>t!==null);
 const {data:merchantTxs}=await client.from('transactions').select('amount,occurred_at,type').eq('merchant_id',alert.merchant_id).in('type',['card_payment','payment']).limit(5000);const {data:searches}=await client.from('adverse_media_searches').select('*').eq('alert_id',id);
 const {data:reports}=await client.from('report_drafts').select('*').eq('alert_id',id);
 const {data:news}=await client.from('news_items').select('*').eq('workspace_id',merchant?.workspace_id??DEMO).limit(10);
 const {data:audit}=await client.from('audit_events').select('*').eq('alert_id',id).order('created_at',{ascending:false}).limit(100);const {data:alertPersons}=await client.from('persons').select('id,full_name,roles').eq('merchant_id',alert.merchant_id);return {alert,merchant,audit:audit??[],transactions:transactions??[],merchantTxs:merchantTxs??[],persons:alertPersons??[],searches:searches??[],reports:reports??[],news:news??[]};
}
export const getDemoAlert=createServerFn({method:'GET'}).inputValidator(idSchema).handler(({data})=>readAlert(publicClient(),data.id));
export const getPrivateAlert=createServerFn({method:'GET'}).middleware([requireSupabaseAuth]).inputValidator(idSchema).handler(({context,data})=>readAlert(context.supabase,data.id));
export type DeskData=Awaited<ReturnType<typeof getDemoDesk>>;
export type CaseData=Awaited<ReturnType<typeof getDemoCase>>;
export type AlertData=Awaited<ReturnType<typeof getDemoAlert>>;
export const getDemoConfiguration=createServerFn({method:'GET'}).handler(async()=>{const client=publicClient();const {data:settings,error}=await client.from('workspace_settings').select('*').eq('workspace_id',DEMO).single();const {data:rules,error:rulesError}=await client.from('monitoring_rules').select('*').eq('workspace_id',DEMO);if(error||rulesError)throw new Error('CONFIGURATION_UNAVAILABLE');return {settings,rules:rules??[]};});

async function readTransactions(client:ReturnType<typeof publicClient>,workspace:string,only?:string[]){const {data:merchants,error}=await client.from('merchants').select('id').eq('workspace_id',workspace).is('deleted_at',null).limit(500);if(error)throw new Error('DESK_UNAVAILABLE');const ids=(merchants??[]).map(m=>m.id).filter(id=>!only||only.includes(id));if(!ids.length)return [];type Row={id:string;merchant_id:string;amount:number;occurred_at:string;type:string;payer_country:string;card_fingerprint:string;channel:string};const cols='id,merchant_id,amount,occurred_at,type,payer_country,card_fingerprint,channel';const page=(from:number)=>client.from('transactions').select(cols,from===0?{count:'exact'}:undefined).in('merchant_id',ids).order('occurred_at').order('id').range(from,from+999);const first=await page(0);if(first.error)throw new Error('DESK_UNAVAILABLE');const total=Math.min(first.count??(first.data?.length??0),50000);const rest=await Promise.all(Array.from({length:Math.max(0,Math.ceil(total/1000)-1)},(_,k)=>page((k+1)*1000)));if(rest.some(r=>r.error))throw new Error('DESK_UNAVAILABLE');return [first,...rest].flatMap(r=>(r.data??[]) as Row[]);}
export const getDemoTransactions=createServerFn({method:'GET'}).handler(()=>readTransactions(publicClient(),DEMO));
export const getPrivateTransactions=createServerFn({method:'GET'}).middleware([requireSupabaseAuth]).handler(({context})=>readTransactions(context.supabase as unknown as ReturnType<typeof publicClient>,PRIVATE));
const merchantIds=z.object({ids:z.array(z.string().uuid()).max(500)});
export const getDemoTransactionsFor=createServerFn({method:'GET'}).inputValidator(merchantIds).handler(({data})=>readTransactions(publicClient(),DEMO,data.ids));
export const getPrivateTransactionsFor=createServerFn({method:'GET'}).middleware([requireSupabaseAuth]).inputValidator(merchantIds).handler(({context,data})=>readTransactions(context.supabase as unknown as ReturnType<typeof publicClient>,PRIVATE,data.ids));
