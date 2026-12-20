import { createClient } from '@/lib/supabase/server';
import { redirect } from 'next/navigation';
import PrintButton from '@/components/PrintButton';
export const dynamic = 'force-dynamic';
const inr = (n: number) => '₹' + Number(n).toLocaleString('en-IN');
export default async function Payslip({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const s = await createClient();
  const { data: { user } } = await s.auth.getUser();
  if (!user) redirect('/login');
  const { data: p } = await s.from('school_payroll').select('*').eq('id', id).maybeSingle();
  if (!p) return <main><h1>Payslip not found</h1></main>;
  const { data: st } = await s.from('school_staff').select('*').eq('id', p.staff_id).maybeSingle();
  const row = (k: string, v: string) => <tr><td>{k}</td><td style={{ textAlign: 'right' }}>{v}</td></tr>;
  return (<main style={{ maxWidth: 640 }}>
    <h1>Payslip for {p.month}</h1>
    <p>Demo {st?.unit ?? 'School'} (fictional organisation)</p>
    {p.status !== 'Paid' && <p className="err">Draft: not yet marked paid.</p>}
    <p><b>{st?.full_name}</b><br />Staff code: {st?.staff_code} · {st?.designation}, {st?.department}</p>
    <table><tbody>
      {row('Basic pay', inr(p.basic))}{row('Allowances', inr(p.allowances))}{row('Fixed deductions', '− ' + inr(p.fixed_deductions))}
      {row(`Loss of pay (${p.lop_days} days)`, '− ' + inr(p.lop_deduction))}{row('Net pay', inr(p.net))}
    </tbody></table>
    <p>{p.paid_on ? 'Paid on ' + p.paid_on : ''}</p>
    <p style={{ fontSize: '.85rem' }}>Computer-generated payslip for demonstration. Statutory deductions are not included.</p>
    <PrintButton />
  </main>);
}
