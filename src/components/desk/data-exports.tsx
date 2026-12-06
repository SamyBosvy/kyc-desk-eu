import {useHydrated} from '@tanstack/react-router';
import {useState} from 'react';
import {Download} from 'lucide-react';
import type {DeskData} from '@/lib/desk.functions';
import {downloadBlob} from '@/lib/download';
import {useI18n} from '@/lib/i18n';
export function DataExports({data}:{data:DeskData}){const hydrated=useHydrated();const {t}=useI18n();const [kind,setKind]=useState('cases');const rows=kind==='decisions'?data.decisions:kind==='screening'?data.hits:kind==='monitoring'?data.alerts:data.merchants;const download=()=>{const keys=Object.keys(rows[0]??{});const quote=(v:unknown)=>'"'+String(typeof v==='object'?JSON.stringify(v):v??'').replaceAll('"','""')+'"';const csv=[keys.map(quote).join(','),...rows.map(row=>keys.map(k=>quote((row as Record<string,unknown>)[k])).join(','))].join('\r\n');downloadBlob(new Blob(['\uFEFF'+csv],{type:'text/csv;charset=utf-8'}),'kyc-'+kind+'.csv');};return <div className="flex-actions"><select aria-label={t('export')} value={kind} onChange={e=>setKind(e.target.value)} className="export-select">{['cases','decisions','screening','monitoring'].map(k=><option value={k} key={k}>{t(k)}</option>)}</select><button data-testid={hydrated?"export-ready":undefined} className="button secondary" onClick={download}><Download size={14}/>{t('export')} CSV</button></div>;}
