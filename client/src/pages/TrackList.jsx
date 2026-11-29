import { api } from '../api.js'; import { usePlayer, useLib } from '../context.jsx'; import { Icon } from '../Icons.jsx';
export const MOODS = ['happy', 'chill', 'focus', 'workout', 'sad'];
export const hue = (s) => [...s].reduce((a, c) => (a * 31 + c.charCodeAt(0)) % 360, 7);
export const grad = (s) => { const h = hue(s); return `linear-gradient(135deg,hsl(${h} 75% 58%),hsl(${(h + 60) % 360} 70% 30%))`; };
const ago = (d) => { const m = Math.floor((Date.now() - new Date(d)) / 60000); return m < 1 ? 'just now' : m < 60 ? `${m} min ago` : m < 1440 ? `${Math.floor(m / 60)} h ago` : `${Math.floor(m / 1440)} d ago`; };
export function Cover({ track, size = 48 }) {
  if (track.artwork) return <img className="cover" src={track.artwork} alt="" loading="lazy" style={{ width: size, height: size, objectFit: 'cover' }} />;
  return <div className="cover" style={{ width: size, height: size, fontSize: size * 0.4, fontWeight: 800, background: grad(track.title + track.artist) }}>{track.title[0]}</div>;
}
export function Card({ tracks, i }) {
  const { playList, current, playing } = usePlayer(), t = tracks[i], on = current?._id === t._id;
  return (<button className={'card' + (on ? ' on' : '')} onClick={() => playList(tracks, i)}>
    <Cover track={t} size={156} /><span className="fab"><Icon n={on && playing ? 'pause' : 'play'} size={16} /></span>
    <b>{t.title}</b><span>{t.artist}{t.weeklyPlays ? ` · ${t.weeklyPlays} plays` : ''}</span></button>);
}
export default function TrackList({ tracks, empty = 'Nothing here yet.', onRemove }) {
  const { playList, current, playing } = usePlayer(), { likedIds, toggleLike, playlists, reload, toast } = useLib();
  const addTo = async (pid, tid) => { try { await api(`/playlists/${pid}/tracks`, 'POST', { trackId: tid }); toast('Added to playlist'); reload(); } catch (e) { toast(e.message); } };
  if (!tracks.length) return <p className="empty">{empty}</p>;
  return (<div className="table">{tracks.map((t, i) => {
    const on = current?._id === t._id, liked = likedIds.includes(t._id);
    return (<div key={t._id + i} className={'trow' + (on ? ' on' : '')} onDoubleClick={() => playList(tracks, i)}>
      <button className="idx" aria-label={`Play ${t.title}`} onClick={() => playList(tracks, i)}><span className="num">{on && playing ? <Icon n="pause" size={14} /> : i + 1}</span><span className="pl"><Icon n={on && playing ? 'pause' : 'play'} size={14} /></span></button>
      <Cover track={t} size={42} /><div className="meta"><b>{t.title}</b><span>{t.artist}</span></div>
      <span className="chip">{t.mood}</span><span className="plays">{t.playedAt ? ago(t.playedAt) : t.source === 'itunes' ? '' : `${t.plays || 0} plays`}</span>
      <button className={'icon' + (liked ? ' liked' : '')} aria-label="Like" onClick={() => toggleLike(t._id)}><Icon n="heart" on={liked} /></button>
      {onRemove ? <button className="icon" aria-label="Remove" onClick={() => onRemove(t._id)}><Icon n="x" size={16} /></button>
        : playlists.some(p => !p.autoMood) && <select className="add" value="" aria-label="Add to playlist" onChange={(e) => e.target.value && addTo(e.target.value, t._id)}>
          <option value="">Add</option>{playlists.filter(p => !p.autoMood).map(p => <option key={p._id} value={p._id}>{p.name}</option>)}</select>}
    </div>);
  })}</div>);
}
