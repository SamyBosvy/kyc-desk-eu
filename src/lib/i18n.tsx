import {createContext,useContext,useEffect,useState,type ReactNode} from 'react';
import {fr,type TranslationKey} from '@/locales/fr';
import {en} from '@/locales/en';
type Language='fr'|'en';
const Context=createContext({language:'en' as Language,setLanguage:(_l:Language)=>{},theme:'light',setTheme:(_t:string)=>{},t:(k:string):string=>k});
export function I18nProvider({children}:{children:ReactNode}){
 const [language,setLanguage]=useState<Language>('en'); const [theme,setTheme]=useState('light');
 useEffect(()=>{document.documentElement.lang=language;},[language]);
 useEffect(()=>{document.documentElement.classList.toggle('dark',theme==='dark');},[theme]);
 const t=(key:string)=>{const k=key as TranslationKey;return (language==='fr'?fr[k]:en[k])??key;};
 return <Context.Provider value={{language,setLanguage,theme,setTheme,t}}>{children}</Context.Provider>;
}
export const useI18n=()=>useContext(Context);
export const currency=(n:number,lang:string)=>new Intl.NumberFormat(lang==='fr'?'fr-FR':'en-IE',{style:'currency',currency:'EUR',maximumFractionDigits:0}).format(n);
export const dateLabel=(d:string,lang:string)=>new Intl.DateTimeFormat(lang==='fr'?'fr-FR':'en-GB',{day:'2-digit',month:'short',year:'numeric',timeZone:'Europe/Dublin'}).format(new Date(d));
