'use client';
import { useState } from 'react';
import { createClient } from '@/lib/supabase/client';
export type Field = { n: string; l: string; t?: string; o?: string[] };
export default function Form({ rpc, fields, btn, done }: { rpc: string; fields: Field[]; btn: string; done: string }) {
  const [msg, setMsg] = useState('');
  const [ok, setOk] = useState(false);
  const [busy, setBusy] = useState(false);
  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = e.currentTarget;
    const fd = new FormData(f);
    const p: Record<string, unknown> = {};
    fields.forEach((x) => { p[x.n] = x.t === 'checks' ? fd.getAll(x.n) : String(fd.get(x.n) ?? ''); });
    setBusy(true); setMsg('');
    const { data, error } = await createClient().rpc(rpc, { p });
    setBusy(false);
    if (error) { setOk(false); setMsg('Could not submit. Please check the organisation, contact person and phone number and try again.'); return; }
    setOk(true); setMsg(`${done} Your reference is ${data}.`); f.reset();
  }
  return (
    <form onSubmit={submit} className="card">
      <div className="grid">
        {fields.map((x) => (
          <label key={x.n} className={x.t === 'textarea' || x.t === 'checks' ? 'full' : ''}>{x.l}
            {x.t === 'select' ? <select name={x.n}>{x.o!.map((o) => <option key={o}>{o}</option>)}</select>
            : x.t === 'textarea' ? <textarea name={x.n} rows={2} />
            : x.t === 'checks' ? <span className="chk">{x.o!.map((o) => <span key={o}><input type="checkbox" name={x.n} value={o} /> {o}</span>)}</span>
            : <input name={x.n} type={x.t || 'text'} />}
          </label>
        ))}
      </div>
      <button className="btn" disabled={busy}>{busy ? 'Sending…' : btn}</button>
      {msg && <p className={ok ? 'ok' : 'err'}>{msg}</p>}
    </form>
  );
}
