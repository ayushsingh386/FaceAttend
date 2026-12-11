import { queryOptions } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import type { Database } from '@/integrations/supabase/types';
export type Student = Database['public']['Tables']['students']['Row'];
export type Attendance = Database['public']['Tables']['attendance']['Row'];
export const emptyData = { students: [] as Student[], attendance: [] as Attendance[], departments: [] as { id: string; name: string }[], profiles: [] as { id: string; full_name: string; email: string }[], roles: [] as { user_id: string; role: 'admin' | 'teacher' }[], profile: null as { id: string; full_name: string; email: string } | null, role: '' as string, settings: { minimum_percentage: 75, timezone: 'Asia/Kolkata' } };
export type AppData = typeof emptyData;
async function allRows<T>(request: (start: number, end: number) => PromiseLike<{ data: T[] | null; error: { message: string } | null }>): Promise<T[]> {
  const rows: T[] = []; let start = 0;
  while (true) { const { data, error } = await request(start, start + 999); if (error) throw new Error(error.message); rows.push(...(data ?? [])); if (!data || data.length < 1000) return rows; start += 1000; }
}
export const appQueryOptions = () => queryOptions({ queryKey: ['faceattend'], staleTime: 15000, queryFn: async (): Promise<AppData> => {
  const { data: { user }, error } = await supabase.auth.getUser(); if (error || !user) throw new Error('Please sign in to continue.');
  const [profileResult, roleResult] = await Promise.all([supabase.from('profiles').select('id,full_name,email').eq('id', user.id).single(), supabase.from('user_roles').select('role').eq('user_id', user.id)]);
  if (profileResult.error || roleResult.error) throw new Error('Unable to load your staff profile.');
  const role = roleResult.data?.some(r => r.role === 'admin') ? 'admin' : roleResult.data?.some(r => r.role === 'teacher') ? 'teacher' : '';
  if (!role) return { ...emptyData, profile: profileResult.data };
  const [students, attendance, departments, settingsResult, profiles, roles] = await Promise.all([
    allRows<Student>((s,e) => supabase.from('students').select('*').order('created_at', { ascending: false }).order('id').range(s,e)),
    allRows<Attendance>((s,e) => supabase.from('attendance').select('*').order('attendance_time', { ascending: false }).order('id').range(s,e)),
    allRows<{id:string;name:string}>((s,e) => supabase.from('departments').select('*').order('name').range(s,e)),
    supabase.from('attendance_settings').select('minimum_percentage,timezone').eq('id',1).single(),
    role === 'admin' ? allRows<{id:string;full_name:string;email:string}>((s,e) => supabase.from('profiles').select('id,full_name,email').order('created_at').range(s,e)) : Promise.resolve([]),
    role === 'admin' ? allRows<{user_id:string;role:'admin'|'teacher'}>((s,e) => supabase.from('user_roles').select('user_id,role').order('id').range(s,e)) : Promise.resolve([]),
  ]);
  if (settingsResult.error) throw new Error(settingsResult.error.message);
  return { students, attendance, departments, settings: settingsResult.data, profiles, roles, profile: profileResult.data, role };
}});
export async function markAttendance(id: string, method: 'manual' | 'face') {
  const { error } = await supabase.rpc('mark_attendance', { _student_id: id, _method: method });
  if (error) throw new Error(error.code === '23505' ? 'Attendance already marked for this student today.' : error.message);
}
export function pageHead(title: string) { return { meta: [{title: `${title} · FaceAttend`},{name:'description',content:'Smart, secure face recognition attendance for your campus.'},{property:'og:title',content:`${title} · FaceAttend`},{property:'og:description',content:'Smart, secure face recognition attendance for your campus.'},{property:'og:type',content:'website'},{name:'twitter:card',content:'summary'}] }; }
