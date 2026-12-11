import { useState } from 'react';
import { loginUser, registerUser } from '../api';
import Message from './Message';

const Account = ({ session, onLogin, onLogout }) => {
  const [mode, setMode] = useState('login');
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [message, setMessage] = useState(null);
  const [saving, setSaving] = useState(false);
  const submit = async (event) => { event.preventDefault(); setSaving(true); setMessage(null); try { const data = mode === 'register' ? await registerUser(form) : await loginUser(form.email, form.password); onLogin(data.token, data.user); setMessage({ type: 'success', text: 'Logged in successfully.' }); } catch (error) { setMessage({ type: 'error', text: error.message }); } finally { setSaving(false); } };
  if (session) return <section><h2 className="text-2xl font-bold">Account</h2><div className="card mt-6 max-w-xl"><span className="rounded-full bg-green-100 px-3 py-1 text-sm font-medium text-green-700">{session.user.role}</span><p className="mt-4 font-semibold">{session.user.name}</p><p className="text-sm text-slate-500">{session.user.email}</p><button onClick={onLogout} className="primary-button mt-5">Logout</button></div></section>;
  return <section><div className="mb-6 flex items-center justify-between"><div><h2 className="text-2xl font-bold">Account</h2><p className="text-slate-500">Register or log in to park a vehicle.</p></div><span className="endpoint-badge">POST /api/auth/{mode}</span></div><Message message={message} /><div className="mb-4 flex gap-2"><button onClick={() => setMode('login')} className="text-button">Login</button><button onClick={() => setMode('register')} className="text-button">Register</button></div><form onSubmit={submit} className="card max-w-xl space-y-4">{mode === 'register' && <label className="block text-sm font-medium">Name<input className="field mt-1" value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} required /></label>}<label className="block text-sm font-medium">Email<input className="field mt-1" type="email" value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} required /></label><label className="block text-sm font-medium">Password<input className="field mt-1" type="password" value={form.password} onChange={(event) => setForm({ ...form, password: event.target.value })} minLength="8" required /></label><button className="primary-button" disabled={saving}>{mode === 'register' ? 'Register' : 'Login'}</button></form></section>;
};
export default Account;
