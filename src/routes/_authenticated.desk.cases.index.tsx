import {createFileRoute} from '@tanstack/react-router';
import {QueuePage} from '@/components/desk/queue';
import {deskQuery,pageHead} from '@/lib/desk.queries';
import {queueSearch,queueStrip} from '@/lib/search';
import {DeskError,DeskNotFound} from '@/components/desk/errors';
export const Route=createFileRoute('/_authenticated/desk/cases/')({validateSearch:queueSearch,search:queueStrip,loader:({context})=>context.queryClient.ensureQueryData(deskQuery(false)),head:()=>pageHead('Cases'),component:()=><QueuePage all demo={false}/>,errorComponent:DeskError,notFoundComponent:DeskNotFound});
