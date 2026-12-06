import {createFileRoute} from '@tanstack/react-router';
import {SettingsPage} from '@/components/desk/settings';
import {deskQuery,pageHead} from '@/lib/desk.queries';
import {queueSearch} from '@/lib/search';
import {DeskError,DeskNotFound} from '@/components/desk/errors';
export const Route=createFileRoute('/_authenticated/desk/settings')({validateSearch:queueSearch,loader:({context})=>context.queryClient.ensureQueryData(deskQuery(false)),head:()=>pageHead('KYC Desk'),component:()=><SettingsPage demo={false}/>,errorComponent:DeskError,notFoundComponent:DeskNotFound});
