import {createFileRoute} from '@tanstack/react-router';
import {SettingsPage} from '@/components/desk/settings';
import {deskQuery,pageHead} from '@/lib/desk.queries';
import {queueSearch,queueStrip} from '@/lib/search';
import {DeskError,DeskNotFound} from '@/components/desk/errors';
export const Route=createFileRoute('/settings')({validateSearch:queueSearch,search:queueStrip,loader:({context})=>context.queryClient.ensureQueryData(deskQuery()),head:()=>pageHead('Settings'),component:()=><SettingsPage/>,errorComponent:DeskError,notFoundComponent:DeskNotFound});
