'use server';
import { revalidatePath } from 'next/cache';
import { createClient } from '@/lib/supabase/server';
const R = () => revalidatePath('/demo/college');
const t = (fd: FormData, k: string, n: number) => String(fd.get(k) ?? '').trim().slice(0, n);
export async function addStudent(fd: FormData) {
  const s = await createClient();
  if (!t(fd, 'roll_no', 30) || !t(fd, 'full_name', 150)) return;
  await s.from('college_students').insert({ roll_no: t(fd, 'roll_no', 30), full_name: t(fd, 'full_name', 150),
    department_id: t(fd, 'department_id', 50) || null, course_id: t(fd, 'course_id', 50) || null,
    year: Number(fd.get('year')) || 1, fee_amount: Number(fd.get('fee_amount')) || 0 });
  R();
}
export async function resetDemo() { const s = await createClient(); await s.rpc('seed_college_demo'); R(); }
