import {createFileRoute} from '@tanstack/react-router';
import {z} from 'zod';
import {QualityPage} from '@/components/desk/quality-page';
import {deskQuery,pageHead} from '@/lib/desk.queries';
import {DeskError,DeskNotFound} from '@/components/desk/errors';
const search=z.object({tab:z.enum(['qa','metrics','rules','queries']).catch('qa').default('qa')});
export const Route=createFileRoute('/_authenticated/desk/quality')({validateSearch:search,loader:({context})=>context.queryClient.ensureQueryData(deskQuery(false)),head:()=>pageHead('Quality & MI'),component:Page,errorComponent:DeskError,notFoundComponent:DeskNotFound});
function Page(){const {tab}=Route.useSearch();return <QualityPage demo={false} tab={tab}/>;}
