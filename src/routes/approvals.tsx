import {createFileRoute} from '@tanstack/react-router';
import {ApprovalsPage} from '@/components/desk/approvals';
import {deskQuery,pageHead} from '@/lib/desk.queries';
import {queueSearch,queueStrip} from '@/lib/search';
import {DeskError,DeskNotFound} from '@/components/desk/errors';
export const Route=createFileRoute('/approvals')({validateSearch:queueSearch,search:queueStrip,loader:({context})=>context.queryClient.ensureQueryData(deskQuery()),head:()=>pageHead('Awaiting approval'),component:()=><ApprovalsPage/>,errorComponent:DeskError,notFoundComponent:DeskNotFound});
