import {useState} from 'react';
import {useQuery,useMutation,useQueryClient} from '@tanstack/react-query';
import {useServerFn} from '@tanstack/react-start';
import {toast} from 'sonner';
import {getAccount} from '@/lib/auth.functions';
import {generateSyntheticMonitoring} from '@/lib/actions.functions';
import {useI18n} from '@/lib/i18n';
import type {DeskData} from '@/lib/desk.functions';
export function SyntheticMonitoring({data}:{data:DeskData}){const {t}=useI18n();const queryClient=useQueryClient();const accountFn=useServerFn(getAccount);const generate=useServerFn(generateSyntheticMonitoring);const account=useQuery({queryKey:['account'],queryFn:()=>accountFn()});const [id,setId]=useState('');const mutation=useMutation({mutationFn:generate,onSuccess:()=>{queryClient.invalidateQueries({queryKey:['desk']});toast.success(t('saved'));},onError:()=>toast.error(t('error'))});if(account.data?.role!=='owner')return null;return <div className="notice"><div><strong>{t('synthetic')}</strong><p>{t('syntheticMonitoringHint')}</p><div className="flex-actions mt-4"><select aria-label={t('merchant')} className="export-select" value={id} onChange={e=>setId(e.target.value)}><option value="">{t('merchant')}</option>{data.merchants.filter(m=>['approved','conditions'].includes(m.status)).map(m=><option key={m.id} value={m.id}>{m.legal_name}</option>)}</select><button className="button secondary" disabled={!id||mutation.isPending} onClick={()=>mutation.mutate({data:{merchant_id:id}})}>{t('generateSynthetic')}</button></div></div></div>;}
