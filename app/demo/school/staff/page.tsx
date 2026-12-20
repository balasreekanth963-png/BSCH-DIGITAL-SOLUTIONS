import { createClient } from '@/lib/supabase/server';
import { redirect } from 'next/navigation';
import { addStaff, generatePayroll, setLop, markPaid, seedStaff } from './actions';
export const dynamic = 'force-dynamic';
/* eslint-disable @typescript-eslint/no-explicit-any */
const inr = (n: number) => '₹' + Number(n).toLocaleString('en-IN');
export default async function Staff({ searchParams }: { searchParams: Promise<{ m?: string; unit?: string }> }) {
  const q = await searchParams;
  const unit = ['School', 'College', 'Retail'].includes(q.unit ?? '') ? q.unit! : 'School';
  const s = await createClient();
  const { data: { user } } = await s.auth.getUser();
  if (!user) redirect('/login');
  const { data: me } = await s.from('profiles').select('role').eq('id', user.id).single();
  if (!me || !['admin', 'staff'].includes(me.role)) return <main><h1>No access</h1></main>;
  const month = /^\d{4}-\d{2}$/.test(q.m ?? '') ? q.m! : new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Kolkata' }).slice(0, 7);
  const { data: sf } = await s.from('school_staff').select('*').eq('unit', unit).order('staff_code');
  const { data: pr } = await s.from('school_payroll').select('*').eq('month', month);
  const SF: any[] = sf ?? [], PR: any[] = (pr ?? []).filter((x: any) => (sf ?? []).some((z: any) => z.id === x.staff_id));
  const nm = (id: string) => SF.find((x) => x.id === id)?.full_name ?? '-';
  const sum = (a: any[]) => a.reduce((n, x) => n + Number(x.net), 0);
  const stats: [string, string | number][] = [['Active staff', SF.filter((x) => x.status === 'Active').length], ['Net payable', inr(sum(PR))],
    ['Paid', inr(sum(PR.filter((x) => x.status === 'Paid')))], ['Pending', inr(sum(PR.filter((x) => x.status === 'Pending')))]];
  return (<main>
    <h1>Staff and payroll: {unit}</h1><p>{['School', 'College', 'Retail'].map((u) => <a key={u} href={`?unit=${u}`} style={{ marginRight: 12 }}>{u}</a>)}</p><p><a href="/demo">Back to demos</a> | <a href="/demo/school/staff/attendance">Attendance and logins</a></p>
    <p className="err">Demo data is fictional. Net pay = basic + allowances − fixed deductions − loss-of-pay (monthly pay ÷ 30 × unpaid days). PF, ESI, TDS and other statutory rules are not calculated here.</p>
    <form action={seedStaff}><input type="hidden" name="unit" value={unit} /><button className="btn">Load demo staff</button></form>
    <h2>Payroll for {month}</h2>
    <form method="get" className="card"><input type="hidden" name="unit" value={unit} /><label>Month<input type="month" name="m" defaultValue={month} /></label><button className="btn">Show</button></form>
    <form action={generatePayroll}><input type="hidden" name="month" value={month} /><button className="btn">Generate payroll for {month}</button></form>
    <div className="stats" style={{ marginTop: 12 }}>{stats.map(([k, v]) => <div className="card" key={k}><b>{v}</b>{k}</div>)}</div>
    {PR.length === 0 && <p>No payroll for this month yet. Press Generate payroll.</p>}
    <div className="sc"><table><thead><tr><th>Staff</th><th>Basic</th><th>Allowances</th><th>Fixed deductions</th><th>Unpaid days</th><th>LOP deduction</th><th>Net pay</th><th>Status</th><th></th></tr></thead><tbody>
      {PR.map((x) => <tr key={x.id}><td>{nm(x.staff_id)}</td><td>{inr(x.basic)}</td><td>{inr(x.allowances)}</td><td>{inr(x.fixed_deductions)}</td>
        <td>{x.status === 'Pending' ? <form action={setLop} style={{ display: 'flex', gap: 4 }}><input type="hidden" name="id" value={x.id} /><input name="days" type="number" step="0.5" min="0" max="31" defaultValue={x.lop_days} style={{ width: 70 }} /><button className="btn">Save</button></form> : x.lop_days}</td>
        <td>{inr(x.lop_deduction)}</td><td><b>{inr(x.net)}</b></td><td>{x.status}{x.paid_on ? ' ' + x.paid_on : ''}</td>
        <td>{x.status === 'Pending' && <form action={markPaid}><input type="hidden" name="id" value={x.id} /><button className="btn">Mark paid</button></form>}</td></tr>)}
    </tbody></table></div>
    <h2>Staff records</h2>
    <div className="sc"><table><thead><tr><th>Code</th><th>Name</th><th>Designation</th><th>Department</th><th>Phone</th><th>Basic</th><th>Allowances</th><th>Deductions</th></tr></thead><tbody>
      {SF.map((x) => <tr key={x.id}><td>{x.staff_code}</td><td>{x.full_name}</td><td>{x.designation}</td><td>{x.department}</td><td>{x.phone}</td><td>{inr(x.basic)}</td><td>{inr(x.allowances)}</td><td>{inr(x.fixed_deductions)}</td></tr>)}</tbody></table></div>
    <h2>Add staff</h2>
    <form action={addStaff} className="card"><input type="hidden" name="unit" value={unit} /><div className="grid">
      <label>Staff code<input name="staff_code" required /></label><label>Full name<input name="full_name" required /></label><label>Designation<input name="designation" /></label><label>Department<input name="department" /></label>
      <label>Phone<input name="phone" type="tel" /></label><label>Basic (₹)<input name="basic" type="number" min="0" /></label><label>Allowances (₹)<input name="allowances" type="number" min="0" /></label><label>Fixed deductions (₹)<input name="fixed_deductions" type="number" min="0" /></label></div>
      <button className="btn">Add staff</button></form>
  </main>);
}
