import {createFileRoute} from '@tanstack/react-router';
import {AlertPage} from '@/components/desk/monitoring';
import {alertQuery,pageHead} from '@/lib/desk.queries';
import {tabSearch} from '@/lib/search';
import {DeskError,DeskNotFound} from '@/components/desk/errors';
export const Route=createFileRoute('/monitoring/$id')({validateSearch:tabSearch,loader:({context,params})=>context.queryClient.ensureQueryData(alertQuery(params.id,true)),head:()=>pageHead('KYC Desk'),component:Detail,errorComponent:DeskError,notFoundComponent:DeskNotFound});
function Detail(){const {id}=Route.useParams();return <AlertPage id={id} demo={true}/>;}
