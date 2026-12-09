import {createFileRoute} from '@tanstack/react-router';
import {redirect} from '@tanstack/react-router';
import {QueuePage} from '@/components/desk/queue';
import {deskQuery,pageHead} from '@/lib/desk.queries';
import {indexSearch,indexStrip} from '@/lib/search';
import {DeskError,DeskNotFound} from '@/components/desk/errors';
export const Route=createFileRoute('/')({validateSearch:indexSearch,search:indexStrip, beforeLoad:({search})=>{if(search.setup)throw redirect({to:'/auth',search:{setup:1,email:typeof search.email==='string'?search.email:''}});},loader:({context})=>context.queryClient.ensureQueryData(deskQuery()),head:()=>pageHead('My queue'),component:()=><QueuePage/>,errorComponent:DeskError,notFoundComponent:DeskNotFound});
