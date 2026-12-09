import {createFileRoute} from '@tanstack/react-router';
import {AlertPage} from '@/components/desk/monitoring';
import {alertQuery,pageHead} from '@/lib/desk.queries';
import {tabSearch} from '@/lib/search';
import {DeskError,DeskNotFound,orNotFound} from '@/components/desk/errors';
export const Route=createFileRoute('/_authenticated/desk/monitoring/$id')({validateSearch:tabSearch,loader:({context,params})=>orNotFound(params.id,()=>context.queryClient.ensureQueryData(alertQuery(params.id,false))),head:({loaderData})=>{const d=loaderData as {alert?:{reference?:string};merchant?:{legal_name?:string}}|undefined;return pageHead([d?.alert?.reference,d?.merchant?.legal_name].filter(Boolean).join(' · ')||'Alert');},component:Detail,errorComponent:DeskError,notFoundComponent:DeskNotFound});
function Detail(){const {id}=Route.useParams();return <AlertPage id={id} demo={false}/>;}
