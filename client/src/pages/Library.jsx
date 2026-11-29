import { useEffect, useState } from 'react'; import { api } from '../api.js'; import { useLib } from '../context.jsx';
import TrackList, { MOODS, grad } from './TrackList.jsx';
export default function Library() {
  const { playlists, reload, toast, likedIds } = useLib(), [liked, setLiked] = useState([]), [name, setName] = useState('');
  useEffect(() => { api('/tracks/liked').then(setLiked).catch(() => {}); }, [likedIds]);
  const run = async (fn, ok) => { try { await fn(); toast(ok); reload(); } catch (e) { toast(e.message); } };
  return (<>
    <h1>Your library</h1>
    <h2>Mood mixes</h2><p className="muted">One tap builds a playlist from every track that fits your mood.</p>
    <div className="moods">{MOODS.map(m => <button key={m} className="mood" style={{ background: grad(m + 'x') }} onClick={() => run(() => api(`/playlists/mood/${m}`, 'POST'), `${m} mix is ready`)}>{m} mix</button>)}</div>
    <h2>New playlist</h2>
    <div className="inline"><input placeholder="Playlist name" value={name} onChange={e => setName(e.target.value)} />
      <button className="primary" onClick={() => run(async () => { await api('/playlists', 'POST', { name }); setName(''); }, 'Playlist created')}>Create playlist</button></div>
    <h2>Liked songs</h2><TrackList tracks={liked} empty="Tap ♡ on any song to save it here." />
    {playlists.map(p => (<section key={p._id}><h2>{p.name}<button className="link" onClick={() => run(() => api(`/playlists/${p._id}`, 'DELETE'), 'Playlist deleted')}>Delete playlist</button></h2>
      <TrackList tracks={p.tracks.filter(Boolean)} empty="This playlist is empty. Add songs from the Home page." onRemove={(tid) => run(() => api(`/playlists/${p._id}/tracks/${tid}`, 'DELETE'), 'Removed')} /></section>))}
  </>);
}
