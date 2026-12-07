import {createFileRoute} from '@tanstack/react-router';
import {AboutPage} from '@/components/desk/about-page';
import {pageHead} from '@/lib/desk.queries';
export const Route=createFileRoute('/about')({head:()=>pageHead('About'),component:()=><AboutPage/>});
