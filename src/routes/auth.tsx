import {createFileRoute} from '@tanstack/react-router';
import {AuthForm} from '@/components/desk/auth-form';
import {authSearch} from '@/lib/search';
import {pageHead} from '@/lib/desk.queries';
export const Route=createFileRoute('/auth')({validateSearch:authSearch,head:()=>pageHead('Sign in'),component:AuthForm});
