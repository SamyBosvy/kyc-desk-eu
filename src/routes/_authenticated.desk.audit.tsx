import {createFileRoute} from '@tanstack/react-router';
import {AuditPage} from '@/components/desk/audit-page';
import {queueSearch,queueStrip} from '@/lib/search';
import {pageHead} from '@/lib/desk.queries';
export const Route=createFileRoute('/_authenticated/desk/audit')({validateSearch:queueSearch,search:queueStrip,head:()=>pageHead('Audit log'),component:AuditPage});
