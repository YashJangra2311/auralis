import { useState } from 'react'; import { useNavigate, Link } from 'react-router-dom'; import { useAuth } from '../context.jsx';
export default function Auth({ mode }) {
  const [form, setForm] = useState({ name: '', email: '', password: '' }), [err, setErr] = useState(''), { authenticate } = useAuth(), nav = useNavigate();
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });
  const submit = async (e) => { e.preventDefault(); try { setErr(''); await authenticate(mode, form); nav('/'); } catch (x) { setErr(x.message); } };
  return (<div className="authwrap">
    <div className="brand"><div className="logo big">Auralis</div><h1>Every mood has a soundtrack.</h1><p>Search, build mood playlists and see what's trending this week.</p></div>
    <form className="auth" onSubmit={submit}><h2>{mode === 'login' ? 'Log in' : 'Create your account'}</h2>
      {mode === 'register' && <input placeholder="Name" value={form.name} onChange={set('name')} />}
      <input placeholder="Email" type="email" value={form.email} onChange={set('email')} />
      <input placeholder="Password (6+ characters)" type="password" value={form.password} onChange={set('password')} />
      {err && <p className="err">{err}</p>}
      <button className="primary big" type="submit">{mode === 'login' ? 'Log in' : 'Sign up'}</button>
      <Link to={mode === 'login' ? '/register' : '/login'}>{mode === 'login' ? "Don't have an account? Sign up" : 'Already have an account? Log in'}</Link></form></div>);
}
