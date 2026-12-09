import {createFileRoute} from '@tanstack/react-router';
import {ApprovalsPage} from '@/components/desk/approvals';
import {deskQuery,pageHead} from '@/lib/desk.queries';
import {queueSearch,queueStrip} from '@/lib/search';
import {DeskError,DeskNotFound} from '@/components/desk/errors';
export const Route=createFileRoute('/_authenticated/desk/approvals')({validateSearch:queueSearch,search:queueStrip,loader:({context})=>context.queryClient.ensureQueryData(deskQuery(false)),head:()=>pageHead('Awaiting approval'),component:()=><ApprovalsPage demo={false}/>,errorComponent:DeskError,notFoundComponent:DeskNotFound});
