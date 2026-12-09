import {createFileRoute} from '@tanstack/react-router';
import {MonitoringPage} from '@/components/desk/monitoring';
import {deskQuery,pageHead} from '@/lib/desk.queries';
import {queueSearch,queueStrip} from '@/lib/search';
import {DeskError,DeskNotFound} from '@/components/desk/errors';
export const Route=createFileRoute('/_authenticated/desk/monitoring/')({validateSearch:queueSearch,search:queueStrip,loader:({context})=>context.queryClient.ensureQueryData(deskQuery(false)),head:()=>pageHead('Monitoring'),component:()=><MonitoringPage demo={false}/>,errorComponent:DeskError,notFoundComponent:DeskNotFound});
