import { createFileRoute } from '@tanstack/react-router';
import { Dashboard } from '@/components/dashboard';
import { pageHead } from '@/lib/data';
export const Route = createFileRoute('/')({ head:()=>pageHead('Dashboard'),component:()=> <Dashboard guest/> });
