'use client';
import { useState } from 'react';
import { createClient } from '@/lib/supabase/client';
export default function Login() {
  const [msg, setMsg] = useState('');
  async function act(signup: boolean, f: HTMLFormElement) {
    const fd = new FormData(f); const email = String(fd.get('email')); const password = String(fd.get('password'));
    const s = createClient();
    const r = signup ? await s.auth.signUp({ email, password }) : await s.auth.signInWithPassword({ email, password });
    if (r.error) { setMsg(r.error.message); return; }
    if (signup) { setMsg('Account created. If email confirmation is on, confirm your email, then log in.'); return; }
    const { data: { user } } = await s.auth.getUser(); const { data: pr } = await s.from('profiles').select('role').eq('id', user!.id).single(); window.location.href = pr?.role === 'school_staff' ? '/my' : '/admin';
  }
  return (<main><h1>Login</h1>
    <form className="card" onSubmit={(e) => e.preventDefault()}>
      <div className="grid"><label>Email<input name="email" type="email" required /></label>
      <label>Password<input name="password" type="password" minLength={8} required /></label></div>
      <button type="button" className="btn" onClick={(e) => act(false, e.currentTarget.form!)}>Log in</button>{' '}
      <button type="button" className="btn" onClick={(e) => act(true, e.currentTarget.form!)}>Create account</button>
      {msg && <p className="err">{msg}</p>}
    </form>
    <p>Staff members: use the email and password your administrator gave you.</p></main>);
}
