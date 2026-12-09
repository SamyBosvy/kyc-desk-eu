import {useHydrated} from '@tanstack/react-router';
import {useState} from 'react';
import {Download,FileText} from 'lucide-react';
import {toast} from 'sonner';
import {makeDossierPdf,type PdfSection,type PdfCover} from '@/lib/pdf-export';
import {deliverFile} from '@/lib/download';
import {useI18n} from '@/lib/i18n';
export function PdfButton({title,reference,sections,cover}:{title:string;reference:string;sections:PdfSection[];cover?:PdfCover}){const hydrated=useHydrated();const {t}=useI18n();const [blob,setBlob]=useState<Blob|null>(null);const [pending,setPending]=useState(false);return <button data-testid={hydrated?"pdf-ready":undefined} className="button secondary" disabled={pending} onClick={async()=>{if(blob){deliverFile(blob,reference+'.pdf');return;}setPending(true);try{setBlob(await makeDossierPdf(title,reference,t('safety'),sections,cover));}catch{toast.error(t('error'));}finally{setPending(false);}}}>{blob?<Download size={14}/>:<FileText size={14}/>} {t(blob?'downloadPdf':pending?'preparingPdf':'preparePdf')}</button>;}
