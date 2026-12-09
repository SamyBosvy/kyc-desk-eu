import {createFileRoute} from '@tanstack/react-router';
import {MonitoringPage} from '@/components/desk/monitoring';
import {deskQuery,pageHead} from '@/lib/desk.queries';
import {queueSearch,queueStrip} from '@/lib/search';
import {DeskError,DeskNotFound} from '@/components/desk/errors';
export const Route=createFileRoute('/monitoring/')({validateSearch:queueSearch,search:queueStrip,loader:({context})=>context.queryClient.ensureQueryData(deskQuery()),head:()=>pageHead('Monitoring'),component:()=><MonitoringPage/>,errorComponent:DeskError,notFoundComponent:DeskNotFound});
