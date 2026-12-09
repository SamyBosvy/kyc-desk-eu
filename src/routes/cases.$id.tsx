import {createFileRoute} from '@tanstack/react-router';
import {CasePage} from '@/components/desk/case-page';
import {caseQuery,pageHead} from '@/lib/desk.queries';
import {tabSearch} from '@/lib/search';
import {DeskError,DeskNotFound,orNotFound} from '@/components/desk/errors';
export const Route=createFileRoute('/cases/$id')({validateSearch:tabSearch,loader:({context,params})=>orNotFound(params.id,()=>context.queryClient.ensureQueryData(caseQuery(params.id,true))),head:({loaderData})=>pageHead((loaderData as {merchant?:{legal_name?:string}}|undefined)?.merchant?.legal_name??'Case'),component:Detail,errorComponent:DeskError,notFoundComponent:DeskNotFound});
function Detail(){const {id}=Route.useParams();return <CasePage id={id} demo={true}/>;}
