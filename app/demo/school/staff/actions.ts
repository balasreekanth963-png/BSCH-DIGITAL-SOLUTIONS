'use server';
import { revalidatePath } from 'next/cache';
import { createClient } from '@/lib/supabase/server';
const R = () => revalidatePath('/demo/school/staff');
const t = (fd: FormData, k: string, n: number) => String(fd.get(k) ?? '').trim().slice(0, n);
const num = (fd: FormData, k: string) => Math.max(0, Number(fd.get(k)) || 0);
export async function addStaff(fd: FormData) {
  const s = await createClient();
  if (!t(fd, 'staff_code', 30) || !t(fd, 'full_name', 150)) return;
  await s.from('school_staff').insert({ staff_code: t(fd, 'staff_code', 30), full_name: t(fd, 'full_name', 150), designation: t(fd, 'designation', 80),
    department: t(fd, 'department', 80), phone: t(fd, 'phone', 15), unit: t(fd, 'unit', 10) || 'School', basic: num(fd, 'basic'), allowances: num(fd, 'allowances'), fixed_deductions: num(fd, 'fixed_deductions') });
  R();
}
export async function generatePayroll(fd: FormData) { const s = await createClient(); await s.rpc('generate_payroll', { p_month: t(fd, 'month', 7) }); R(); }
export async function setLop(fd: FormData) { const s = await createClient(); await s.rpc('set_lop', { p_payroll: t(fd, 'id', 50), p_days: num(fd, 'days') }); R(); }
export async function markPaid(fd: FormData) {
  const s = await createClient();
  await s.from('school_payroll').update({ status: 'Paid', paid_on: new Date().toISOString().slice(0, 10) }).eq('id', t(fd, 'id', 50)).eq('status', 'Pending');
  R();
}
export async function seedStaff(fd: FormData) { const s = await createClient(); await s.rpc('seed_staff_demo', { p_unit: t(fd, 'unit', 10) || 'School' }); R(); }
