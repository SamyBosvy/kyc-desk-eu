import {createContext,useContext,useEffect,useState,type ReactNode} from 'react';
import {fr,type TranslationKey} from '@/locales/fr';
import {en} from '@/locales/en';
import {extraEn,extraFr} from '@/locales/extra';
type Language='fr'|'en';
const Context=createContext({language:'en' as Language,setLanguage:(_l:Language)=>{},theme:'light',setTheme:(_t:string)=>{},t:(k:string):string=>k});
export function I18nProvider({children}:{children:ReactNode}){
 const [language,setLanguageState]=useState<Language>('en'); const [theme,setTheme]=useState('light');
 useEffect(()=>{document.documentElement.lang=language;},[language]);
 // The language is remembered per browser; read after mount so the server render (English) hydrates cleanly.
 useEffect(()=>{let saved:string|null=null;try{saved=localStorage.getItem('kyc-lang');}catch{/* storage unavailable */}if(saved==='fr'||saved==='en')setLanguageState(saved);},[]);
 const setLanguage=(l:Language)=>{setLanguageState(l);try{localStorage.setItem('kyc-lang',l);}catch{/* storage unavailable */}};
 const [themeChosen,setThemeChosen]=useState(false);
 useEffect(()=>{let saved:string|null=null;try{saved=localStorage.getItem('kyc-theme');}catch{/* storage unavailable */}if(saved==='dark'||saved==='light'){setTheme(saved);setThemeChosen(true);return;}const mq=window.matchMedia('(prefers-color-scheme: dark)');setTheme(mq.matches?'dark':'light');const on=(e:MediaQueryListEvent)=>{setTheme(e.matches?'dark':'light');};mq.addEventListener('change',on);return ()=>mq.removeEventListener('change',on);},[]);
 useEffect(()=>{document.documentElement.classList.toggle('dark',theme==='dark');},[theme]);
 const chooseTheme=(value:string)=>{setTheme(value);setThemeChosen(true);try{localStorage.setItem('kyc-theme',value);}catch{/* storage unavailable */}};void themeChosen;
 const t=(key:string)=>{const k=key as TranslationKey;return (language==='fr'?fr[k]??extraFr[key]:en[k]??extraEn[key])??key;};
 return <Context.Provider value={{language,setLanguage,theme,setTheme:chooseTheme,t}}>{children}</Context.Provider>;
}
export const useI18n=()=>useContext(Context);
export const currency=(n:number,lang:string)=>new Intl.NumberFormat(lang==='fr'?'fr-FR':'en-IE',{style:'currency',currency:'EUR',maximumFractionDigits:0}).format(n);
export const dateLabel=(d:string,lang:string)=>new Intl.DateTimeFormat(lang==='fr'?'fr-FR':'en-GB',{day:'2-digit',month:'short',year:'numeric',timeZone:'Europe/Dublin'}).format(new Date(d));
