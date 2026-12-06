import {createFileRoute} from '@tanstack/react-router';
import {ResetPassword} from '@/components/desk/auth-form';
import {pageHead} from '@/lib/desk.queries';
export const Route=createFileRoute('/reset-password')({head:()=>pageHead('Reset password'),component:ResetPassword});
