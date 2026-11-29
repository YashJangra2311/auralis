import { useEffect, useState } from 'react'; import { api } from '../api.js';
const blank = { title: '', artist: '', genre: '', mood: 'happy', audioUrl: '' };
export default function Admin() {
  const [f, setF] = useState(blank), [tracks, setTracks] = useState([]), [msg, setMsg] = useState('');
  const load = () => api('/tracks?source=local').then(setTracks);
  useEffect(() => { load(); }, []);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const run = async (fn, ok) => { try { await fn(); setMsg(ok); load(); } catch (e) { setMsg(e.message); } };
  return (<><h2>Add a track</h2>
    <div className="form">{['title', 'artist', 'genre', 'audioUrl'].map(k => <input key={k} placeholder={k === 'audioUrl' ? 'Audio URL (https://…mp3)' : k} value={f[k]} onChange={set(k)} />)}
      <select value={f.mood} onChange={set('mood')}>{['happy', 'chill', 'focus', 'workout', 'sad'].map(m => <option key={m}>{m}</option>)}</select>
      <button className="primary" onClick={() => run(async () => { await api('/tracks', 'POST', f); setF(blank); }, 'Track added')}>Add track</button></div>
    {msg && <p className="muted">{msg}</p>}
    <h2>Catalogue ({tracks.length})</h2>
    {tracks.map(t => <div className="row" key={t._id}><div className="meta"><b>{t.title}</b><span>{t.artist} · {t.plays} plays</span></div>
      <button onClick={() => run(() => api(`/tracks/${t._id}`, 'DELETE'), 'Track deleted')}>Delete</button></div>)}</>);
}
