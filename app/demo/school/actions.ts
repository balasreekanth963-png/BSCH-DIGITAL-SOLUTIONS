'use server';
import { revalidatePath } from 'next/cache';
import { createClient } from '@/lib/supabase/server';
const R = () => revalidatePath('/demo/school');
const t = (fd: FormData, k: string, n: number) => String(fd.get(k) ?? '').trim().slice(0, n);
export async function addStudent(fd: FormData) {
  const s = await createClient();
  if (!t(fd, 'admission_no', 30) || !t(fd, 'full_name', 150)) return;
  await s.from('school_students').insert({ admission_no: t(fd, 'admission_no', 30), full_name: t(fd, 'full_name', 150),
    class_name: t(fd, 'class_name', 10), section: t(fd, 'section', 10), guardian_name: t(fd, 'guardian_name', 150), guardian_phone: t(fd, 'guardian_phone', 15) });
  R();
}
export async function mark(fd: FormData) {
  const s = await createClient();
  const status = t(fd, 'status', 10);
  if (!['Present', 'Absent', 'Leave'].includes(status)) return;
  await s.from('school_attendance').upsert({ student_id: t(fd, 'id', 50), att_date: new Date().toISOString().slice(0, 10), status }, { onConflict: 'student_id,att_date' });
  R();
}
export async function pay(fd: FormData) {
  const s = await createClient();
  const amt = Number(fd.get('amount'));
  if (!(amt > 0)) return;
  const { data: f } = await s.from('school_fees').select('amount,paid,receipt_no').eq('id', t(fd, 'id', 50)).single();
  if (!f) return;
  await s.from('school_fees').update({ paid: Math.min(Number(f.amount), Number(f.paid) + amt),
    receipt_no: f.receipt_no ?? 'DEMO-RCPT-' + Date.now().toString().slice(-6) }).eq('id', t(fd, 'id', 50));
  R();
}
export async function resetDemo() { const s = await createClient(); await s.rpc('seed_school_demo'); R(); }
