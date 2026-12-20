'use server';
import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { createAdminClient } from '@/lib/supabase/admin';
const back = (m: string) => redirect('/demo/school/staff/logins?msg=' + encodeURIComponent(m));
async function isAdmin() {
  const s = await createClient();
  const { data: { user } } = await s.auth.getUser();
  if (!user) return false;
  const { data: me } = await s.from('profiles').select('role').eq('id', user.id).single();
  return me?.role === 'admin';
}
const okEmail = (e: string) => /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(e);
export async function createLogin(fd: FormData) {
  if (!(await isAdmin())) return back('Only a BSCH admin can do this.');
  const staff = String(fd.get('staff'));
  const email = String(fd.get('email')).trim().toLowerCase().slice(0, 200);
  const password = String(fd.get('password'));
  if (!okEmail(email) || password.length < 8) return back('Enter a valid email and a password of at least 8 characters.');
  let msg = 'Login created. Share the email and password with the staff member.';
  try {
    const a = createAdminClient();
    const { data: st } = await a.from('school_staff').select('id,full_name,profile_id').eq('id', staff).single();
    if (!st) msg = 'Staff member not found.';
    else if (st.profile_id) msg = 'This staff member already has a login. Use reset password instead.';
    else {
      const { data, error } = await a.auth.admin.createUser({ email, password, email_confirm: true, user_metadata: { full_name: st.full_name } });
      if (error || !data.user) msg = 'Could not create login: ' + (error?.message ?? 'unknown error');
      else {
        await a.from('profiles').update({ role: 'school_staff', full_name: st.full_name }).eq('id', data.user.id);
        await a.from('school_staff').update({ profile_id: data.user.id }).eq('id', staff);
      }
    }
  } catch { msg = 'Could not create login. Check that SUPABASE_SERVICE_ROLE_KEY is set in Vercel.'; }
  back(msg);
}
export async function resetPassword(fd: FormData) {
  if (!(await isAdmin())) return back('Only a BSCH admin can do this.');
  const password = String(fd.get('password'));
  if (password.length < 8) return back('Password must be at least 8 characters.');
  let msg = 'Password changed. Share the new password with the staff member.';
  try {
    const a = createAdminClient();
    const { data: st } = await a.from('school_staff').select('profile_id').eq('id', String(fd.get('staff'))).single();
    if (!st?.profile_id) msg = 'This staff member has no login yet.';
    else { const { error } = await a.auth.admin.updateUserById(st.profile_id, { password }); if (error) msg = 'Could not change password: ' + error.message; }
  } catch { msg = 'Could not change password. Check that SUPABASE_SERVICE_ROLE_KEY is set in Vercel.'; }
  back(msg);
}
