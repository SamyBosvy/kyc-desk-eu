import {useRouter,useRouterState,Link,notFound,type ErrorComponentProps} from '@tanstack/react-router';
import {SearchX} from 'lucide-react';
import {useI18n} from '@/lib/i18n';

/** What a failed page load means: a case or alert that does not exist, or a real error. */
export function errorKind(message:string|undefined,path:string):'case'|'alert'|'other'{
  if(!message||!/NOT_FOUND/.test(message))return 'other';
  return /\/monitoring\//.test(path)?'alert':'case';
}

export function DeskError({error,reset}:ErrorComponentProps){const {t}=useI18n();const router=useRouter();const path=useRouterState({select:s=>s.location.pathname});const kind=errorKind((error as Error|undefined)?.message,path);const desk=path.startsWith('/desk');
if(kind!=='other')return <div className="empty"><SearchX size={28}/><h2>{t(kind==='alert'?'nf_alert':'nf_case')}</h2><p className="muted">{t('nf_hint')}</p><Link to={kind==='alert'?(desk?'/desk/monitoring':'/monitoring'):(desk?'/desk/cases':'/cases')} className="button secondary mt-4">{t(kind==='alert'?'nf_toAlerts':'nf_toCases')}</Link></div>;
return <div className="empty"><h2>{t('loadError')}</h2><button className="button secondary mt-4" onClick={()=>{router.invalidate();reset();}}>{t('continue')}</button></div>;}
/** A missing case or alert becomes a real not-found (HTTP 404) instead of an error. */
const UUID=/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
export async function orNotFound<T>(id:string,load:()=>Promise<T>):Promise<T>{if(!UUID.test(id))throw notFound();try{return await load();}catch(e){if(/NOT_FOUND/.test((e as Error)?.message??''))throw notFound();throw e;}}
export function DeskNotFound(){const {t}=useI18n();const path=useRouterState({select:s=>s.location.pathname});const desk=path.startsWith('/desk');const alert=/\/monitoring\//.test(path);const detail=/\/(cases|monitoring)\/[^/]+$/.test(path);
if(detail)return <div className="empty"><SearchX size={28}/><h2>{t(alert?'nf_alert':'nf_case')}</h2><p className="muted">{t('nf_hint')}</p><Link to={alert?(desk?'/desk/monitoring':'/monitoring'):(desk?'/desk/cases':'/cases')} className="button secondary mt-4">{t(alert?'nf_toAlerts':'nf_toCases')}</Link></div>;
return <div className="empty"><p>{t('noRecords')}</p><Link to="/" className="button secondary mt-4">{t('back')}</Link></div>;}
