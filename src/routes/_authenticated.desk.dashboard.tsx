import {createFileRoute} from '@tanstack/react-router';
import {DashboardPage} from '@/components/desk/dashboard';
import {deskQuery,pageHead} from '@/lib/desk.queries';
import {queueSearch} from '@/lib/search';
import {DeskError,DeskNotFound} from '@/components/desk/errors';
export const Route=createFileRoute('/_authenticated/desk/dashboard')({validateSearch:queueSearch,loader:({context})=>context.queryClient.ensureQueryData(deskQuery(false)),head:()=>pageHead('KYC Desk'),component:()=><DashboardPage demo={false}/>,errorComponent:DeskError,notFoundComponent:DeskNotFound});
