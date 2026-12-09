import {createFileRoute} from '@tanstack/react-router';
import {NetworkPage} from '@/components/desk/network-page';
import {deskQuery,pageHead} from '@/lib/desk.queries';
import {DeskError,DeskNotFound} from '@/components/desk/errors';
export const Route=createFileRoute('/_authenticated/desk/network')({loader:({context})=>context.queryClient.ensureQueryData(deskQuery(false)),head:()=>pageHead('Network'),component:()=><NetworkPage demo={false}/>,errorComponent:DeskError,notFoundComponent:DeskNotFound});
