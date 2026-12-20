import { createClient } from '@/lib/supabase/server';
import { redirect } from 'next/navigation';
import { addStudent, resetDemo } from './actions';
export const dynamic = 'force-dynamic';
/* eslint-disable @typescript-eslint/no-explicit-any */
export default async function College({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const q = await searchParams;
  const s = await createClient();
  const { data: { user } } = await s.auth.getUser();
  if (!user) redirect('/login');
  const { data: me } = await s.from('profiles').select('role').eq('id', user.id).single();
  if (!me || !['admin', 'staff'].includes(me.role)) return <main><h1>No access</h1></main>;
  let qs: any = s.from('college_students').select('*').order('roll_no');
  if (q.dept) qs = qs.eq('department_id', q.dept);
  if (q.course) qs = qs.eq('course_id', q.course);
  if (q.year) qs = qs.eq('year', Number(q.year));
  if (q.status) qs = qs.eq('status', q.status);
  const { data: st } = await qs;
  const { data: dd } = await s.from('college_departments').select('*').order('name');
  const { data: cc } = await s.from('college_courses').select('*').order('name');
  const { data: ff } = await s.from('college_faculty').select('*').order('full_name');
  const { data: mm } = await s.from('college_marks').select('*');
  const S: any[] = st ?? [], D: any[] = dd ?? [], C: any[] = cc ?? [], Fa: any[] = ff ?? [], M: any[] = mm ?? [];
  const dn = (id: string) => D.find((x) => x.id === id)?.name ?? '-';
  const cn = (id: string) => C.find((x) => x.id === id)?.name ?? '-';
  const avgM = (id: string) => { const r = M.filter((x) => x.student_id === id); return r.length ? Math.round(r.reduce((n, x) => n + (Number(x.marks) / Number(x.max_marks)) * 100, 0) / r.length) + '%' : '-'; };
  const pending = S.reduce((n, x) => n + Number(x.fee_amount) - Number(x.fee_paid), 0);
  const attAvg = S.length ? Math.round(S.reduce((n, x) => n + Number(x.attendance_pct), 0) / S.length) : 0;
  const stats: [string, string | number][] = [['Students (filtered)', S.length], ['Faculty', Fa.length], ['Departments', D.length], ['Avg attendance', attAvg + '%'], ['Fees pending', '₹' + pending.toLocaleString('en-IN')]];
  const Sel = ({ n, label, opts }: { n: string; label: string; opts: [string, string][] }) =>
    <label>{label}<select name={n} defaultValue={q[n] ?? ''}><option value="">All</option>{opts.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select></label>;
  return (<main>
    <h1>College management demo</h1>
    <p className="err">Demo data: all names and numbers below are fictional. Attendance is a demo summary figure.</p>
    <form action={resetDemo}><button className="btn">Reset demo data</button></form>
    <div className="stats" style={{ marginTop: 12 }}>{stats.map(([k, v]) => <div className="card" key={k}><b>{v}</b>{k}</div>)}</div>
    <h2>Filters</h2>
    <form className="card" method="get"><div className="grid">
      <Sel n="dept" label="Department" opts={D.map((x) => [x.id, x.name])} /><Sel n="course" label="Course" opts={C.map((x) => [x.id, x.name])} />
      <Sel n="year" label="Year" opts={['1', '2', '3'].map((y) => [y, 'Year ' + y])} /><Sel n="status" label="Status" opts={['Active', 'Passed out', 'Discontinued'].map((y) => [y, y])} /></div>
      <button className="btn">Apply</button> <a href="/demo/college">Clear</a></form>
    <h2>Students</h2>{S.length === 0 && <p>No students. Press Reset demo data to load sample records.</p>}
    <div className="sc"><table><thead><tr><th>Roll no</th><th>Name</th><th>Department</th><th>Course</th><th>Year</th><th>Status</th><th>Attendance</th><th>Internal avg</th><th>Fee pending</th></tr></thead><tbody>
      {S.map((x) => <tr key={x.id}><td>{x.roll_no}</td><td>{x.full_name}</td><td>{dn(x.department_id)}</td><td>{cn(x.course_id)}</td><td>{x.year}</td><td>{x.status}</td><td>{x.attendance_pct}%</td><td>{avgM(x.id)}</td><td>₹{(Number(x.fee_amount) - Number(x.fee_paid)).toLocaleString('en-IN')}</td></tr>)}
    </tbody></table></div>
    <h2>Add student</h2>
    <form action={addStudent} className="card"><div className="grid">
      <label>Roll no<input name="roll_no" required /></label><label>Full name<input name="full_name" required /></label>
      <label>Department<select name="department_id"><option value="">-</option>{D.map((x) => <option key={x.id} value={x.id}>{x.name}</option>)}</select></label>
      <label>Course<select name="course_id"><option value="">-</option>{C.map((x) => <option key={x.id} value={x.id}>{x.name}</option>)}</select></label>
      <label>Year<input name="year" type="number" min="1" max="6" defaultValue="1" /></label><label>Total fee (₹)<input name="fee_amount" type="number" min="0" /></label></div>
      <button className="btn">Add student</button></form>
    <h2>Faculty</h2>
    <div className="sc"><table><thead><tr><th>Name</th><th>Department</th><th>Designation</th></tr></thead><tbody>
      {Fa.map((x) => <tr key={x.id}><td>{x.full_name}</td><td>{dn(x.department_id)}</td><td>{x.designation}</td></tr>)}</tbody></table></div>
  </main>);
}
