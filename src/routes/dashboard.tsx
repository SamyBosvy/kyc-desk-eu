import {createFileRoute} from '@tanstack/react-router';
import {DashboardPage} from '@/components/desk/dashboard';
import {deskQuery,pageHead} from '@/lib/desk.queries';
import {queueSearch,queueStrip} from '@/lib/search';
import {DeskError,DeskNotFound} from '@/components/desk/errors';
export const Route=createFileRoute('/dashboard')({validateSearch:queueSearch,search:queueStrip,loader:({context})=>context.queryClient.ensureQueryData(deskQuery()),head:()=>pageHead('Dashboard'),component:()=><DashboardPage/>,errorComponent:DeskError,notFoundComponent:DeskNotFound});
