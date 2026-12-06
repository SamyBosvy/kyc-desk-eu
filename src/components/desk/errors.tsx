import {useRouter,Link,type ErrorComponentProps} from '@tanstack/react-router';
import {useI18n} from '@/lib/i18n';
export function DeskError({reset}:ErrorComponentProps){const {t}=useI18n();const router=useRouter();return <div className="empty"><h2>{t('error')}</h2><button className="button secondary mt-4" onClick={()=>{router.invalidate();reset();}}>{t('continue')}</button></div>;}
export function DeskNotFound(){const {t}=useI18n();return <div className="empty"><p>{t('noRecords')}</p><Link to="/" className="button secondary mt-4">{t('back')}</Link></div>;}
