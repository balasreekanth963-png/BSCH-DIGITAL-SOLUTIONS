import { createClient } from '@/lib/supabase/server';
import { redirect } from 'next/navigation';
import { createLogin, resetPassword } from './actions';
export const dynamic = 'force-dynamic';
/* eslint-disable @typescript-eslint/no-explicit-any */
export default async function Logins({ searchParams }: { searchParams: Promise<{ msg?: string }> }) {
  const q = await searchParams;
  const s = await createClient();
  const { data: { user } } = await s.auth.getUser();
  if (!user) redirect('/login');
  const { data: me } = await s.from('profiles').select('role').eq('id', user.id).single();
  if (!me || me.role !== 'admin') return <main><h1>No access</h1><p>Only a BSCH admin can manage staff logins.</p></main>;
  const { data: sf } = await s.from('school_staff').select('id,staff_code,full_name,profile_id').order('staff_code');
  const { data: pf } = await s.from('profiles').select('id,email');
  const SF: any[] = sf ?? [], PF: any[] = pf ?? [];
  const em = (id: string) => PF.find((p) => p.id === id)?.email ?? '';
  const free = SF.filter((x) => !x.profile_id), used = SF.filter((x) => x.profile_id);
  return (<main>
    <h1>Staff logins</h1><p><a href="/demo/school/staff/attendance">Back to attendance</a></p>
    {q.msg && <p className="ok"><b>{q.msg}</b></p>}
    <h2>Create a login</h2>
    <p>Choose the staff member, enter their email and a password you decide. Share both with them. They sign in on the Login page and land on their punch-in page. No email confirmation is needed.</p>
    <form action={createLogin} className="card"><div className="grid">
      <label>Staff<select name="staff">{free.map((x) => <option key={x.id} value={x.id}>{x.staff_code} {x.full_name}</option>)}</select></label>
      <label>Login email<input name="email" type="email" required /></label>
      <label>Password (min 8)<input name="password" type="text" minLength={8} required /></label></div><button className="btn">Create login</button></form>
    <h2>Reset a password</h2>
    <form action={resetPassword} className="card"><div className="grid">
      <label>Staff<select name="staff">{used.map((x) => <option key={x.id} value={x.id}>{x.staff_code} {x.full_name}</option>)}</select></label>
      <label>New password (min 8)<input name="password" type="text" minLength={8} required /></label></div><button className="btn">Change password</button></form>
    <h2>Who has a login</h2>
    <div className="sc"><table><thead><tr><th>Code</th><th>Name</th><th>Login email</th></tr></thead><tbody>
      {SF.map((x) => <tr key={x.id}><td>{x.staff_code}</td><td>{x.full_name}</td><td>{x.profile_id ? em(x.profile_id) : 'No login yet'}</td></tr>)}</tbody></table></div>
  </main>);
}
