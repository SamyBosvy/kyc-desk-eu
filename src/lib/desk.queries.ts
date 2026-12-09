import {queryOptions} from '@tanstack/react-query';
import {getDemoTransactions,getDemoTransactionsFor,getPrivateTransactionsFor,getPrivateTransactions,getDemoDesk,getPrivateDesk,getDemoCase,getPrivateCase,getDemoAlert,getPrivateAlert} from './desk.functions';
export const deskQuery=(demo=true)=>queryOptions({queryKey:['desk',demo],queryFn:()=>demo?getDemoDesk():getPrivateDesk(),staleTime:30000});
export const caseQuery=(id:string,demo=true)=>queryOptions({queryKey:['case',demo,id],queryFn:()=>demo?getDemoCase({data:{id}}):getPrivateCase({data:{id}}),staleTime:30000});
export const alertQuery=(id:string,demo=true)=>queryOptions({queryKey:['alert',demo,id],queryFn:()=>demo?getDemoAlert({data:{id}}):getPrivateAlert({data:{id}}),staleTime:30000});
export const pageHead=(title:string)=>({meta:[{title:`${title} · KYC Desk`},{name:'description',content:'Merchant review and monitoring desk. Synthetic compliance training only.'},{property:'og:title',content:`${title} · KYC Desk`},{property:'og:description',content:'Synthetic merchant review and monitoring training.'},{property:'og:type',content:'website'},{name:'twitter:card',content:'summary'}]});

export const txQuery=(demo=true)=>queryOptions({queryKey:['transactions',demo],queryFn:()=>demo?getDemoTransactions():getPrivateTransactions(),staleTime:demo?Infinity:300000});
/** Transactions of a few merchants only: the case explorer and condition checks do not need the whole workspace. */
export const txForQuery=(demo:boolean,ids:string[])=>queryOptions({queryKey:['transactions',demo,[...ids].sort().join(',')],queryFn:()=>demo?getDemoTransactionsFor({data:{ids}}):getPrivateTransactionsFor({data:{ids}}),staleTime:demo?Infinity:300000,enabled:ids.length>0});
