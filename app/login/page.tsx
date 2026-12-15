'use client';
import { useState } from 'react';
import { createClient } from '@/lib/supabase/client';
export default function Login() {
  const [msg, setMsg] = useState('');
  async function go(e: React.FormEvent<HTMLFormElement>, signup: boolean) {
    e.preventDefault();
  }
  async function act(signup: boolean, f: HTMLFormElement) {
    const fd = new FormData(f); const email = String(fd.get('email')); const password = String(fd.get('password'));
    const s = createClient();
    const r = signup ? await s.auth.signUp({ email, password }) : await s.auth.signInWithPassword({ email, password });
    if (r.error) { setMsg(r.error.message); return; }
    if (signup) { setMsg('Account created. If email confirmation is on, confirm your email, then log in.'); return; }
    window.location.href = '/admin';
  }
  return (<main><h1>Staff login</h1>
    <form className="card" onSubmit={(e) => go(e, false)}>
      <div className="grid"><label>Email<input name="email" type="email" required /></label>
      <label>Password<input name="password" type="password" minLength={8} required /></label></div>
      <button type="button" className="btn" onClick={(e) => act(false, e.currentTarget.form!)}>Log in</button>{' '}
      <button type="button" className="btn" onClick={(e) => act(true, e.currentTarget.form!)}>Create account</button>
      {msg && <p className="err">{msg}</p>}
    </form>
    <p>New accounts can see nothing until set as staff in the database.</p></main>);
}
