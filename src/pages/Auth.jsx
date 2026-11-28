import { useState } from 'react';
import { Navigate, useNavigate, useSearchParams } from 'react-router-dom';
import { signIn, signUp, useSession } from '../auth-client.js';

export default function Auth() {
  const [params] = useSearchParams();
  const nav = useNavigate();
  const { data: session, isPending } = useSession();
  const [mode, setMode] = useState(params.get('mode') === 'signup' ? 'signup' : 'signin');
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  // Only allow in-app redirects (e.g. "/checkout").
  const next = params.get('next');
  const dest = next && next.startsWith('/') && !next.startsWith('//') ? next : '/';

  if (!isPending && session) return <Navigate to={dest} replace />;

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  async function submit(e) {
    e.preventDefault();
    setError('');
    if (mode === 'signup' && !form.name.trim()) return setError('Please enter your name');
    if (!/^\S+@\S+\.\S+$/.test(form.email)) return setError('Enter a valid email');
    if (form.password.length < 8) return setError('Password must be at least 8 characters');
    setBusy(true);
    const { error: err } = mode === 'signup'
      ? await signUp.email({ name: form.name.trim(), email: form.email, password: form.password })
      : await signIn.email({ email: form.email, password: form.password });
    setBusy(false);
    if (err) return setError(err.message || 'Something went wrong');
    nav(dest, { replace: true });
  }

  return (
    <form className="form auth" onSubmit={submit} noValidate>
      <h1>{mode === 'signup' ? 'Create your account' : 'Sign in'}</h1>
      {mode === 'signup' && (
        <label>Name<input value={form.name} onChange={set('name')} autoComplete="name" /></label>
      )}
      <label>Email<input type="email" value={form.email} onChange={set('email')} autoComplete="email" /></label>
      <label>Password
        <input type="password" value={form.password} onChange={set('password')}
          autoComplete={mode === 'signup' ? 'new-password' : 'current-password'} />
      </label>
      {error && <p className="err" role="alert">{error}</p>}
      <button className="btn block" type="submit" disabled={busy}>
        {busy ? 'Please wait…' : mode === 'signup' ? 'Sign up' : 'Sign in'}
      </button>
      <p className="muted center">
        {mode === 'signup' ? 'Already have an account? ' : 'New here? '}
        <button type="button" className="link inline" onClick={() => { setMode(mode === 'signup' ? 'signin' : 'signup'); setError(''); }}>
          {mode === 'signup' ? 'Sign in' : 'Create an account'}
        </button>
      </p>
    </form>
  );
}
