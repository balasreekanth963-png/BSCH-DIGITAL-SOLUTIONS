import { createClient } from '@/lib/supabase/server';
import { redirect } from 'next/navigation';
export const dynamic = 'force-dynamic';
/* eslint-disable @typescript-eslint/no-explicit-any */
const tm = (d: string) => new Date(d).toLocaleTimeString('en-IN', { timeZone: 'Asia/Kolkata', hour: '2-digit', minute: '2-digit' });
export default async function Att({ searchParams }: { searchParams: Promise<{ m?: string; msg?: string }> }) {
  const q = await searchParams;
  const s = await createClient();
  const { data: { user } } = await s.auth.getUser();
  if (!user) redirect('/login');
  const { data: me } = await s.from('profiles').select('role').eq('id', user.id).single();
  if (!me || !['admin', 'staff'].includes(me.role)) return <main><h1>No access</h1></main>;
  const month = /^\d{4}-\d{2}$/.test(q.m ?? '') ? q.m! : new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Kolkata' }).slice(0, 7);
  const [y, mo] = month.split('-').map(Number);
  const to = `${month}-${String(new Date(y, mo, 0).getDate()).padStart(2, '0')}`;
  const { data: sf } = await s.from('school_staff').select('id,staff_code,full_name,profile_id').order('staff_code');
  const { data: hh } = await s.rpc('staff_day_hours', { p_from: month + '-01', p_to: to });
  const SF: any[] = sf ?? [], H: any[] = (hh ?? []).sort((a: any, b: any) => (a.work_date < b.work_date ? 1 : -1));
  const nm = (id: string) => SF.find((x) => x.id === id)?.full_name ?? '-';
  return (<main>
    <h1>Staff attendance and logins</h1><p><a href="/demo/school/staff">Back to staff and payroll</a></p>
    {q.msg && <p className="ok"><b>{q.msg}</b></p>}
    <p><a className="btn" href="/demo/school/staff/logins">Create or reset staff logins</a></p>
    <h2>Summary for {month}</h2>
    <form method="get" className="card"><label>Month<input type="month" name="m" defaultValue={month} /></label><button className="btn">Show</button></form>
    <div className="sc"><table><thead><tr><th>Staff</th><th>Days recorded</th><th>Total hours</th><th>Days under 8 h</th></tr></thead><tbody>
      {SF.map((x) => { const r = H.filter((h) => h.sid === x.id); return <tr key={x.id}><td>{x.full_name}</td><td>{r.length}</td><td>{r.reduce((n, h) => n + Number(h.hours ?? 0), 0).toFixed(2)}</td><td>{r.filter((h) => h.hours == null || Number(h.hours) < 8).length}</td></tr>; })}</tbody></table></div>
    <h2>Daily details</h2>{H.length === 0 && <p>No punches this month.</p>}
    <div className="sc"><table><thead><tr><th>Date</th><th>Staff</th><th>First in</th><th>Last out</th><th>Hours</th><th>Result</th></tr></thead><tbody>
      {H.map((h) => <tr key={h.sid + h.work_date}><td>{h.work_date}</td><td>{nm(h.sid)}</td><td>{h.first_in ? tm(h.first_in) : '-'}</td><td>{h.last_out ? tm(h.last_out) : '-'}</td><td>{h.hours ?? '-'}</td><td>{h.hours == null ? 'Incomplete' : Number(h.hours) >= 8 ? 'Full day' : 'Short'}</td></tr>)}</tbody></table></div>
  </main>);
}
