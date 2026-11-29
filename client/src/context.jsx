import { createContext, useContext, useState, useRef, useEffect } from 'react';
import { api, store } from './api.js';
const AuthCtx = createContext(), PlayerCtx = createContext(), LibCtx = createContext();
export const useAuth = () => useContext(AuthCtx), usePlayer = () => useContext(PlayerCtx), useLib = () => useContext(LibCtx);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(store.user);
  const authenticate = async (mode, form) => { const d = await api(`/auth/${mode}`, 'POST', form); store.save(d); setUser(d.user); };
  const updateUser = (u) => { localStorage.setItem('mb_user', JSON.stringify(u)); setUser(u); };
  const logout = async () => { try { await api('/auth/logout', 'POST'); } catch {} store.clear(); setUser(null); };
  return <AuthCtx.Provider value={{ user, authenticate, logout, updateUser }}>{children}</AuthCtx.Provider>;
}

export function LibProvider({ children }) {
  const { user } = useAuth();
  const [likedIds, setLiked] = useState([]), [playlists, setPlaylists] = useState([]), [msg, setMsg] = useState('');
  const reload = async () => {
    if (!user) return;
    try { const [l, p] = await Promise.all([api('/tracks/liked'), api('/playlists')]); setLiked(l.map(t => t._id)); setPlaylists(p); } catch {}
  };
  useEffect(() => { reload(); }, [user?.id]);
  const toast = (m) => { setMsg(m); setTimeout(() => setMsg(''), 2200); };
  const toggleLike = async (id) => { try { const r = await api(`/tracks/${id}/like`, 'POST'); toast(r.liked ? 'Added to Liked songs' : 'Removed from Liked songs'); reload(); } catch (e) { toast(e.message); } };
  return <LibCtx.Provider value={{ likedIds, playlists, reload, toggleLike, toast }}>{children}{msg && <div className="toast">{msg}</div>}</LibCtx.Provider>;
}

export function PlayerProvider({ children }) {
  const audio = useRef(new Audio());
  const [queue, setQueue] = useState([]), [index, setIndex] = useState(-1), [playing, setPlaying] = useState(false);
  const [time, setTime] = useState(0), [dur, setDur] = useState(0), [volume, setVol] = useState(0.8), [shuffle, setShuffle] = useState(false);
  const current = queue[index];
  const playList = (tracks, i = 0) => { if (queue === tracks && i === index) return toggle(); setQueue(tracks); setIndex(i); };
  const next = () => setIndex(i => shuffle && queue.length > 1 ? (i + 1 + Math.floor(Math.random() * (queue.length - 1))) % queue.length : (i + 1 < queue.length ? i + 1 : i));
  const prev = () => (audio.current.currentTime > 4 ? (audio.current.currentTime = 0) : setIndex(i => Math.max(0, i - 1)));
  const toggle = () => (audio.current.paused ? audio.current.play() : audio.current.pause());
  const seek = (s) => { audio.current.currentTime = s; };
  const setVolume = (v) => { audio.current.volume = v; setVol(v); };
  useEffect(() => { audio.current.volume = volume; }, []);
  useEffect(() => {
    if (!current) return;
    setTime(0); setDur(0); audio.current.src = current.audioUrl; audio.current.play().catch(() => {});
    api(`/tracks/${current._id}/play`, 'POST').catch(() => {});
  }, [current?._id]);
  useEffect(() => {
    const a = audio.current, h = { play: () => setPlaying(true), pause: () => setPlaying(false), ended: next, error: next,
      timeupdate: () => setTime(a.currentTime), loadedmetadata: () => setDur(isFinite(a.duration) ? a.duration : 0), durationchange: () => setDur(isFinite(a.duration) ? a.duration : 0) };
    Object.entries(h).forEach(([k, f]) => a.addEventListener(k, f));
    return () => Object.entries(h).forEach(([k, f]) => a.removeEventListener(k, f));
  });
  return <PlayerCtx.Provider value={{ current, playing, playList, next, prev, toggle, seek, time, dur, volume, setVolume, shuffle, setShuffle }}>{children}</PlayerCtx.Provider>;
}
