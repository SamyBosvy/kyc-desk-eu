import {createFileRoute} from '@tanstack/react-router';
import {ApprovalsPage} from '@/components/desk/approvals';
import {deskQuery,pageHead} from '@/lib/desk.queries';
import {queueSearch} from '@/lib/search';
import {DeskError,DeskNotFound} from '@/components/desk/errors';
export const Route=createFileRoute('/approvals')({validateSearch:queueSearch,loader:({context})=>context.queryClient.ensureQueryData(deskQuery()),head:()=>pageHead('KYC Desk'),component:()=><ApprovalsPage/>,errorComponent:DeskError,notFoundComponent:DeskNotFound});
