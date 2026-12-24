import {createContext,startTransition,useContext,useEffect,useState,type ReactNode} from 'react';
import {fr,type TranslationKey} from '@/locales/fr';
import {en} from '@/locales/en';
import {extraEn,extraFr} from '@/locales/extra';
type Language='fr'|'en';
const Context=createContext({language:'en' as Language,setLanguage:(_l:Language)=>{},theme:'light',setTheme:(_t:string)=>{},t:(k:string):string=>k});
export function I18nProvider({children}:{children:ReactNode}){
 const [language,setLanguageState]=useState<Language>('en'); const [theme,setTheme]=useState('light');
 useEffect(()=>{document.documentElement.lang=language;},[language]);
 // Route heads are English (server-rendered); keep the browser tab title in the interface language.
 useEffect(()=>{if(typeof document==='undefined')return;const apply=()=>{const tl=document.title;const fixed=tabTitle(tl,language);if(fixed!==tl)document.title=fixed;};apply();const obs=new MutationObserver(apply);obs.observe(document.head,{childList:true,characterData:true,subtree:true});return ()=>obs.disconnect();},[language]);
 // The language is remembered per browser; read after mount so the server render (English) hydrates cleanly.
 // A transition, because an urgent update before hydration ends would swap the page for its loading placeholder.
 useEffect(()=>{let saved:string|null=null;try{saved=localStorage.getItem('kyc-lang');}catch{/* storage unavailable */}const chosen=saved;if(chosen==='fr'||chosen==='en')startTransition(()=>setLanguageState(chosen));},[]);
 const setLanguage=(l:Language)=>{setLanguageState(l);try{localStorage.setItem('kyc-lang',l);}catch{/* storage unavailable */}};
 const [themeChosen,setThemeChosen]=useState(false);
 useEffect(()=>{let saved:string|null=null;try{saved=localStorage.getItem('kyc-theme');}catch{/* storage unavailable */}const chosen=saved;if(chosen==='dark'||chosen==='light'){startTransition(()=>{setTheme(chosen);setThemeChosen(true);});return;}const mq=window.matchMedia('(prefers-color-scheme: dark)');startTransition(()=>setTheme(mq.matches?'dark':'light'));const on=(e:MediaQueryListEvent)=>{setTheme(e.matches?'dark':'light');};mq.addEventListener('change',on);return ()=>mq.removeEventListener('change',on);},[]);
 useEffect(()=>{document.documentElement.classList.toggle('dark',theme==='dark');},[theme]);
 const chooseTheme=(value:string)=>{setTheme(value);setThemeChosen(true);try{localStorage.setItem('kyc-theme',value);}catch{/* storage unavailable */}};void themeChosen;
 const t=(key:string)=>{const k=key as TranslationKey;return (language==='fr'?fr[k]??extraFr[key]:en[k]??extraEn[key])??key;};
 return <Context.Provider value={{language,setLanguage,theme,setTheme:chooseTheme,t}}>{children}</Context.Provider>;
}
export const useI18n=()=>useContext(Context);
export const currency=(n:number,lang:string)=>new Intl.NumberFormat(lang==='fr'?'fr-FR':'en-IE',{style:'currency',currency:'EUR',maximumFractionDigits:0}).format(n);
/** A computed figure such as "7.7" or "50%" in the reader's notation (French: 7,7 and 50 %). */
export const figure=(v:string|number,lang:string)=>lang==='fr'?String(v).replace('.',',').replace(/\s?%$/,'\u202f%'):String(v);
export const dateLabel=(d:string,lang:string)=>new Intl.DateTimeFormat(lang==='fr'?'fr-FR':'en-GB',{day:'2-digit',month:'short',year:'numeric',timeZone:'Europe/Dublin'}).format(new Date(d));

const TAB_TITLES:[string,string][]=[['My queue','Ma file'],['Cases','Dossiers'],['Case','Dossier'],['Alert','Alerte'],['Monitoring','Surveillance'],['Dashboard','Pilotage'],['Network','Réseau'],['Awaiting approval','À valider'],['Settings','Paramètres'],['Quality & MI','Qualité'],['About','À propos'],['Audit log','Journal d’audit'],['Sign in','Connexion'],['Reset password','Réinitialiser le mot de passe'],['KYC Desk','KYC Desk']];
/** Translates the page part of "Page · KYC Desk" titles; names and references are kept as they are. */
export function tabTitle(title:string,language:string):string{const pairs=language==='fr'?TAB_TITLES:TAB_TITLES.map(([en,fr])=>[fr,en] as [string,string]);for(const [from,to] of pairs){if(title===from+' · KYC Desk')return to+' · KYC Desk';}return title;}
