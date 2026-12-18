import {createFileRoute} from '@tanstack/react-router';
import {redirect} from '@tanstack/react-router';
import {QueuePage} from '@/components/desk/queue';
import {deskQuery,pageHead} from '@/lib/desk.queries';
import {indexSearch,indexStrip} from '@/lib/search';
import {DeskError,DeskNotFound} from '@/components/desk/errors';
export const Route=createFileRoute('/')({validateSearch:indexSearch,search:indexStrip, beforeLoad:({search})=>{const params=indexSearch.parse(search);if(params.setup)throw redirect({to:'/auth',search:{setup:1,email:typeof params.email==='string'?params.email:''}});},loader:({context})=>context.queryClient.ensureQueryData(deskQuery()),head:()=>{const head=pageHead('My queue');return {...head,meta:[...head.meta,{name:'robots',content:'index, follow'}]};},component:()=><QueuePage/>,errorComponent:DeskError,notFoundComponent:DeskNotFound});
