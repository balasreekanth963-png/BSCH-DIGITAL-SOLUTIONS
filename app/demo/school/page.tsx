import { createClient } from '@/lib/supabase/server';
import { redirect } from 'next/navigation';
import { addStudent, mark, pay, resetDemo } from './actions';
export const dynamic = 'force-dynamic';
/* eslint-disable @typescript-eslint/no-explicit-any */
export default async function School() {
  const s = await createClient();
  const { data: { user } } = await s.auth.getUser();
  if (!user) redirect('/login');
  const { data: me } = await s.from('profiles').select('role').eq('id', user.id).single();
  if (!me || !['admin', 'staff'].includes(me.role)) return <main><h1>No access</h1></main>;
  const today = new Date().toISOString().slice(0, 10);
  const { data: st } = await s.from('school_students').select('*').order('admission_no');
  const { data: at } = await s.from('school_attendance').select('*').eq('att_date', today);
  const { data: fe } = await s.from('school_fees').select('*');
  const S: any[] = st ?? [], A: any[] = at ?? [], F: any[] = fe ?? [];
  const att = (id: string) => A.find((a) => a.student_id === id)?.status ?? 'Not marked';
  const fee = (id: string) => F.find((f) => f.student_id === id);
  const pending = F.reduce((n, f) => n + Number(f.amount) - Number(f.paid), 0);
  const collected = F.reduce((n, f) => n + Number(f.paid), 0);
  const stats: [string, string | number][] = [['Students', S.length], ['Present today', A.filter((a) => a.status === 'Present').length],
    ['Absent today', A.filter((a) => a.status === 'Absent').length], ['Fees collected', '₹' + collected.toLocaleString('en-IN')], ['Fees pending', '₹' + pending.toLocaleString('en-IN')]];
  return (<main>
    <h1>School management demo</h1>
    <p className="err">Demo data: all names and numbers below are fictional.</p>
    <form action={resetDemo}><button className="btn">Reset demo data</button></form>
    <div className="stats" style={{ marginTop: 12 }}>{stats.map(([k, v]) => <div className="card" key={k}><b>{v}</b>{k}</div>)}</div>
    <h2>Add student</h2>
    <form action={addStudent} className="card"><div className="grid">
      <label>Admission no<input name="admission_no" required /></label><label>Full name<input name="full_name" required /></label>
      <label>Class<input name="class_name" /></label><label>Section<input name="section" /></label>
      <label>Guardian<input name="guardian_name" /></label><label>Guardian phone<input name="guardian_phone" type="tel" /></label></div>
      <button className="btn">Add student</button></form>
    <h2>Students, attendance and fees</h2>{S.length === 0 && <p>No students yet. Press Reset demo data to load sample records.</p>}
    <div className="sc"><table><thead><tr><th>Adm no</th><th>Name</th><th>Class</th><th>Guardian</th><th>Today</th><th>Mark</th><th>Fee</th><th>Paid</th><th>Pending</th><th>Receive</th></tr></thead><tbody>
      {S.map((x) => { const f = fee(x.id); return (<tr key={x.id}><td>{x.admission_no}</td><td>{x.full_name}</td><td>{x.class_name}{x.section}</td><td>{x.guardian_name}</td><td>{att(x.id)}</td>
        <td><form action={mark} style={{ display: 'flex', gap: 4 }}><input type="hidden" name="id" value={x.id} />{['Present', 'Absent', 'Leave'].map((v) => <button key={v} name="status" value={v} className="btn">{v[0]}</button>)}</form></td>
        <td>{f ? '₹' + Number(f.amount).toLocaleString('en-IN') : '-'}</td><td>{f ? '₹' + Number(f.paid).toLocaleString('en-IN') : '-'}</td><td>{f ? '₹' + (Number(f.amount) - Number(f.paid)).toLocaleString('en-IN') : '-'}</td>
        <td>{f && Number(f.paid) < Number(f.amount) ? <form action={pay} style={{ display: 'flex', gap: 4 }}><input type="hidden" name="id" value={f.id} /><input name="amount" type="number" min="1" style={{ width: 90 }} /><button className="btn">Pay</button></form> : f?.receipt_no ?? ''}</td></tr>); })}
    </tbody></table></div>
    <p style={{ fontSize: '.85rem' }}>Attendance buttons: P = Present, A = Absent, L = Leave. Receipts here are demo records, not tax invoices.</p>
  </main>);
}
