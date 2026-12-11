import { createFileRoute } from '@tanstack/react-router';
import { useSuspenseQuery } from '@tanstack/react-query';
import { appQueryOptions, pageHead } from '@/lib/data';
import { Dashboard } from '@/components/dashboard';
import { Loading, PageError } from '@/components/common';
export const Route=createFileRoute('/_authenticated/dashboard')({head:()=>pageHead('Dashboard'),loader:({context})=>context.queryClient.ensureQueryData(appQueryOptions()),pendingComponent:Loading,errorComponent:PageError,notFoundComponent:()=> <PageError error="Page not found"/>,component:Page});
function Page(){const {data}=useSuspenseQuery(appQueryOptions());return <Dashboard data={data}/>;}
