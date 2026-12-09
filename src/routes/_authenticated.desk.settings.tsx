import {createFileRoute} from '@tanstack/react-router';
import {SettingsPage} from '@/components/desk/settings';
import {deskQuery,pageHead} from '@/lib/desk.queries';
import {queueSearch,queueStrip} from '@/lib/search';
import {DeskError,DeskNotFound} from '@/components/desk/errors';
export const Route=createFileRoute('/_authenticated/desk/settings')({validateSearch:queueSearch,search:queueStrip,loader:({context})=>context.queryClient.ensureQueryData(deskQuery(false)),head:()=>pageHead('Settings'),component:()=><SettingsPage demo={false}/>,errorComponent:DeskError,notFoundComponent:DeskNotFound});
