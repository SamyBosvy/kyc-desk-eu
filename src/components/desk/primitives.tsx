import type {ReactNode} from 'react';
import {Check,ChevronRight,Clock3,ShieldCheck,AlertTriangle} from 'lucide-react';
import {useI18n,dateLabel} from '@/lib/i18n';
import {useDeskNow,daysUntil,dayKey} from '@/lib/clock';
/** Four-eyes mark: two lenses and a tick, for the second-pair-of-eyes rule at the heart of the desk. */
export function BrandMark({size=24}:{size?:number}){return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><circle cx="7.5" cy="10" r="4.2"/><circle cx="16.5" cy="10" r="4.2"/><path d="M11.7 10h.6"/><path d="M8.5 18.5l2.2 2 4.8-4.6"/></svg>;}
export function Brand(){return <div className="brand"><span className="brand-mark"><BrandMark/></span><div><strong>KYC<span> Desk</span></strong><small>{useI18n().t('tagline')}</small></div></div>;}
export function Badge({value,kind='status',label}:{value:string;kind?:'status'|'risk';label?:string}){const {t}=useI18n();return <span className={`badge ${kind==='risk'?'risk-':''}${value}`}><span className="badge-dot"/>{label??t(value)}</span>;}
export function Sla({date,done=false}:{date:string;done?:boolean}){const {t,language}=useI18n();const now=useDeskNow();const days=daysUntil(date,now);const sameYear=dayKey(new Date(date)).slice(0,4)===dayKey(now).slice(0,4);if(done)return <span className="sla done">—</span>;return <span className={`sla ${days<=1?'urgent':''}`}><Clock3 size={12}/>{days<0?t('overdue'):days===0?t('dueToday'):days===1?t('tomorrow'):(sameYear?dateLabel(date,language).replace(/\s\d{4}$/,''):dateLabel(date,language))}</span>;}
export function Avatar({name,small=false}:{name:string;small?:boolean}){return <span className={`avatar ${small?'small':''} avatar-${name.length%4}`}>{name.split(' ').map(s=>s[0]).slice(0,2).join('').toUpperCase()}</span>;}
export function Panel({title,subtitle,children,action}:{title:string;subtitle?:string;children:ReactNode;action?:ReactNode}){return <section className="panel"><div className="panel-heading"><div><h2>{title}</h2>{subtitle&&<p>{subtitle}</p>}</div>{action}</div>{children}</section>;}
export function Empty({text}:{text?:string}){const {t}=useI18n();return <div className="empty"><ShieldCheck size={28}/><p>{text??t('noRecords')}</p></div>;}
export function Notice({children,warning=false}:{children:ReactNode;warning?:boolean}){return <div className={`notice ${warning?'warning':''}`}>{warning?<AlertTriangle size={18}/>:<ShieldCheck size={18}/>}<div>{children}</div></div>;}
export function Progress({value}:{value:number}){return <span className="progress-cell"><span className="progress-track"><span style={{width:`${value}%`}}/></span><small>{value===100?<Check size={14}/>:`${value}%`}</small></span>;}
export function Arrow(){return <ChevronRight size={16} className="row-arrow"/>;}

/** Analyst name as shown in tables: first name and initial ("Mila V."). */
export function shortName(name:string){const [first,last]=name.trim().split(/\s+/);return last?`${first} ${last[0]}.`:first??'';}
