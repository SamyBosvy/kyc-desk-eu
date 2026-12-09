import {createFileRoute} from '@tanstack/react-router';
import {NetworkPage} from '@/components/desk/network-page';
import {deskQuery,pageHead} from '@/lib/desk.queries';
import {DeskError,DeskNotFound} from '@/components/desk/errors';
export const Route=createFileRoute('/network')({loader:({context})=>context.queryClient.ensureQueryData(deskQuery()),head:()=>pageHead('Network'),component:()=><NetworkPage/>,errorComponent:DeskError,notFoundComponent:DeskNotFound});
