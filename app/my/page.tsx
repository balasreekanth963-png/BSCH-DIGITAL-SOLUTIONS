import { createClient } from '@/lib/supabase/server';
import { redirect } from 'next/navigation';
import Link from 'next/link';
import { punch } from './actions';
export const dynamic = 'force-dynamic';
/* eslint-disable @typescript-eslint/no-explicit-any */
const IST = 'Asia/Kolkata';
const day = (d: Date) => d.toLocaleDateString('en-CA', { timeZone: IST });
const tm = (d: string | Date) => new Date(d).toLocaleTimeString('en-IN', { timeZone: IST, hour: '2-digit', minute: '2-digit' });
const inr = (n: number) => '₹' + Number(n).toLocaleString('en-IN');
export default async function My() {
  const s = await createClient();
  const { data: { user } } = await s.auth.getUser();
  if (!user) redirect('/login');
  const { data: me } = await s.from('school_staff').select('*').eq('profile_id', user.id).maybeSingle();
  if (!me) return <main><h1>Not linked yet</h1><p>Your login ({user.email}) is not linked to a staff record. Ask the administrator to link it.</p></main>;
  const today = day(new Date());
  const { data: pp } = await s.from('staff_punches').select('*').gte('punched_at', new Date(Date.now() - 36 * 3600 * 1000).toISOString()).order('punched_at');
  const P: any[] = (pp ?? []).filter((x: any) => day(new Date(x.punched_at)) === today);
  const last = P.length ? P[P.length - 1].punch_type : null;
  const fin = P.find((x) => x.punch_type === 'in');
  const lout = [...P].reverse().find((x) => x.punch_type === 'out');
  const end = last === 'out' && lout ? new Date(lout.punched_at) : new Date();
  const hrs = fin ? Math.max(0, (end.getTime() - new Date(fin.punched_at).getTime()) / 3600000) : 0;
  const { data: mh } = await s.rpc('staff_day_hours', { p_from: today.slice(0, 7) + '-01', p_to: today });
  const { data: ps } = await s.from('school_payroll').select('*').order('month', { ascending: false });
  const H: any[] = (mh ?? []).sort((a: any, b: any) => (a.work_date < b.work_date ? 1 : -1)), PS: any[] = ps ?? [];
  return (<main>
    <h1>Hello, {me.full_name}</h1>
    <p>{me.designation} · {today}</p>
    <div className="card">
      <p><b>Today:</b> {fin ? 'First in ' + tm(fin.punched_at) : 'Not punched in'}{lout ? ' · Last out ' + tm(lout.punched_at) : ''}</p>
      <p><b>Hours so far:</b> {hrs.toFixed(2)} of 8 required{hrs < 8 && fin ? ' (' + (8 - hrs).toFixed(2) + ' h remaining)' : hrs >= 8 ? ' (complete)' : ''}</p>
      <div style={{ display: 'flex', gap: 8 }}>
        <form action={punch}><input type="hidden" name="type" value="in" /><button className="btn" disabled={last === 'in'}>Punch in</button></form>
        <form action={punch}><input type="hidden" name="type" value="out" /><button className="btn" disabled={last !== 'in'}>Punch out</button></form>
      </div>
      <p style={{ fontSize: '.85rem' }}>Times are recorded by the server, not your phone. Hours are counted from your first punch in to your last punch out each day.</p>
    </div>
    <h2>Today&apos;s punches</h2>{P.length === 0 && <p>None yet.</p>}
    <ul>{P.map((x) => <li key={x.id}>{x.punch_type === 'in' ? 'In' : 'Out'} at {tm(x.punched_at)}</li>)}</ul>
    <h2>This month</h2>
    <div className="sc"><table><thead><tr><th>Date</th><th>First in</th><th>Last out</th><th>Hours</th><th>Result</th></tr></thead><tbody>
      {H.map((x) => <tr key={x.work_date}><td>{x.work_date}</td><td>{x.first_in ? tm(x.first_in) : '-'}</td><td>{x.last_out ? tm(x.last_out) : '-'}</td><td>{x.hours ?? '-'}</td><td>{x.hours == null ? 'Incomplete' : Number(x.hours) >= 8 ? 'Full day' : 'Short'}</td></tr>)}</tbody></table></div>
    <h2>My payslips</h2>{PS.length === 0 && <p>No payslips yet.</p>}
    <div className="sc"><table><thead><tr><th>Month</th><th>Net pay</th><th>Paid on</th><th></th></tr></thead><tbody>
      {PS.map((x) => <tr key={x.id}><td>{x.month}</td><td>{inr(x.net)}</td><td>{x.paid_on}</td><td><Link className="btn" href={`/my/payslip/${x.id}`}>View / download</Link></td></tr>)}</tbody></table></div>
  </main>);
}
