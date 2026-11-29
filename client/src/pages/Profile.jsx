import { useState } from 'react'; import { api } from '../api.js'; import { useAuth, useLib } from '../context.jsx';
export default function Profile() {
  const { user, updateUser } = useAuth(), { toast } = useLib();
  const [f, setF] = useState({ name: user.name, email: user.email }), [pw, setPw] = useState({ currentPassword: '', newPassword: '' }), [err, setErr] = useState('');
  const run = async (fn, ok) => { try { setErr(''); await fn(); toast(ok); } catch (e) { setErr(e.message); } };
  return (<div className="narrow"><h1>Edit profile</h1>
    <h2>Your details</h2>
    <div className="form stack"><label>Name<input value={f.name} onChange={e => setF({ ...f, name: e.target.value })} /></label>
      <label>Email<input type="email" value={f.email} onChange={e => setF({ ...f, email: e.target.value })} /></label>
      <button className="primary" onClick={() => run(async () => updateUser((await api('/auth/me', 'PATCH', f)).user), 'Profile updated')}>Save changes</button></div>
    <h2>Change password</h2>
    <div className="form stack"><label>Current password<input type="password" value={pw.currentPassword} onChange={e => setPw({ ...pw, currentPassword: e.target.value })} /></label>
      <label>New password<input type="password" placeholder="6+ characters" value={pw.newPassword} onChange={e => setPw({ ...pw, newPassword: e.target.value })} /></label>
      <button className="primary" onClick={() => run(async () => { await api('/auth/password', 'POST', pw); setPw({ currentPassword: '', newPassword: '' }); }, 'Password updated')}>Update password</button></div>
    {err && <p className="err">{err}</p>}</div>);
}
