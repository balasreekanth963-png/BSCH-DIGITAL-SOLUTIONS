import { createClient } from '@/lib/supabase/server';
import { redirect } from 'next/navigation';
import { updateLead, updateDemo, signOut } from './actions';
export const dynamic = 'force-dynamic';
const LS = ['New','Contacted','Interested','Meeting Scheduled','Demo Scheduled','Proposal Sent','Negotiation','Won','Lost'];
const DS = ['Requested','Confirmed','Rescheduled','Cancelled'];
/* eslint-disable @typescript-eslint/no-explicit-any */
export default async function Admin() {
  const s = await createClient();
  const { data: { user } } = await s.auth.getUser();
  if (!user) redirect('/login');
  const { data: me } = await s.from('profiles').select('role').eq('id', user.id).single();
  if (!me || !['admin', 'staff'].includes(me.role))
    return <main><h1>No access</h1><p>Your account ({user.email}) is not set up as BSCH staff yet.</p><form action={signOut}><button className="btn">Log out</button></form></main>;
  const { data: leads } = await s.from('leads').select('*').order('created_at', { ascending: false });
  const { data: demos } = await s.from('demo_bookings').select('*').order('created_at', { ascending: false });
  const L: any[] = leads ?? [], D: any[] = demos ?? [];
  const today = new Date().toISOString().slice(0, 10);
  const n = (st: string) => L.filter((x) => x.status === st).length;
  const due = L.filter((x) => x.next_followup && x.next_followup <= today && !['Won', 'Lost'].includes(x.status)).length;
  const stats: [string, number][] = [['Total leads', L.length], ['New', n('New')], ['Interested', n('Interested')], ['Demos scheduled', n('Demo Scheduled')], ['Proposals sent', n('Proposal Sent')], ['Won', n('Won')], ['Lost', n('Lost')], ['Follow-ups due', due]];
  return (<main>
    <h1>Sales CRM</h1><form action={signOut}><button className="btn">Log out</button></form>
    <div className="stats" style={{ marginTop: 12 }}>{stats.map(([k, v]) => <div className="card" key={k}><b>{v}</b>{k}</div>)}</div>
    <h2>Leads</h2>{L.length === 0 && <p>No leads yet.</p>}
    <div className="sc"><table><thead><tr><th>ID</th><th>Organisation</th><th>Type</th><th>Contact</th><th>Phone</th><th>Status</th><th>Follow-up</th><th>Notes</th><th></th></tr></thead><tbody>
      {L.map((x) => (<tr key={x.id}><td>{x.lead_code}</td><td>{x.org_name}</td><td>{x.org_type}</td><td>{x.contact_person}</td><td>{x.phone}</td>
        <td colSpan={4}><form action={updateLead} style={{ display: 'flex', gap: 6 }}><input type="hidden" name="id" value={x.id} />
          <select name="status" defaultValue={x.status}>{LS.map((o) => <option key={o}>{o}</option>)}</select>
          <input type="date" name="next_followup" defaultValue={x.next_followup ?? ''} /><input name="notes" defaultValue={x.notes ?? ''} /><button className="btn">Save</button></form></td></tr>))}
    </tbody></table></div>
    <h2>Demo requests</h2>{D.length === 0 && <p>No demo requests yet.</p>}
    <div className="sc"><table><thead><tr><th>ID</th><th>Organisation</th><th>Contact</th><th>Phone</th><th>Type</th><th>Preferred</th><th>Mode</th><th>Status</th></tr></thead><tbody>
      {D.map((x) => (<tr key={x.id}><td>{x.booking_code}</td><td>{x.org_name}</td><td>{x.contact_person}</td><td>{x.phone}</td><td>{x.demo_type}</td><td>{x.preferred_date} {x.preferred_time}</td><td>{x.meeting_mode}</td>
        <td><form action={updateDemo} style={{ display: 'flex', gap: 6 }}><input type="hidden" name="id" value={x.id} /><select name="status" defaultValue={x.status}>{DS.map((o) => <option key={o}>{o}</option>)}</select><button className="btn">Save</button></form></td></tr>))}
    </tbody></table></div>
  </main>);
}
