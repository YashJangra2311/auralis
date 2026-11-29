import { useState, useEffect } from 'react'; import { Routes, Route, Navigate, NavLink, useLocation, useNavigate } from 'react-router-dom'; import { api } from './api.js'; import { useAuth, usePlayer, useLib } from './context.jsx';
import Auth from './pages/Auth.jsx'; import Browse from './pages/Browse.jsx'; import Library from './pages/Library.jsx'; import Admin from './pages/Admin.jsx'; import Profile from './pages/Profile.jsx'; import History from './pages/History.jsx'; import { Cover, grad } from './pages/TrackList.jsx'; import { Icon } from './Icons.jsx';
const Guard = ({ children, role }) => { const { user } = useAuth(); if (!user) return <Navigate to="/login" />; if (role && user.role !== role) return <Navigate to="/" />; return children; };
const fmt = (s) => (isFinite(s) ? `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}` : '0:00');
function Seek({ p }) {
  return <div className="bar"><span>{fmt(p.time)}</span><input type="range" aria-label="Seek" min="0" max={p.dur || 0} step="0.1" value={Math.min(p.time, p.dur || 0)} disabled={!p.dur}
    onChange={(e) => p.seek(+e.target.value)} style={{ '--v': p.dur ? (p.time / p.dur) * 100 + '%' : '0%' }} /><span>{fmt(p.dur)}</span></div>;
}
function Controls({ p, big }) {
  return <div className="btns"><button className={'icon' + (p.shuffle ? ' liked' : '')} onClick={() => p.setShuffle(!p.shuffle)} aria-label="Shuffle"><Icon n="shuffle" size={big ? 22 : 18} /></button>
    <button className="icon" onClick={p.prev} aria-label="Previous"><Icon n="prev" size={big ? 26 : 18} /></button>
    <button className="pp" onClick={p.toggle} disabled={!p.current} aria-label="Play or pause"><Icon n={p.playing ? 'pause' : 'play'} size={big ? 28 : 18} /></button>
    <button className="icon" onClick={p.next} aria-label="Next"><Icon n="next" size={big ? 26 : 18} /></button></div>;
}
function NowPlaying({ onClose }) {
  const p = usePlayer(), { likedIds, toggleLike } = useLib(), c = p.current;
  useEffect(() => { const k = (e) => e.key === 'Escape' && onClose(); window.addEventListener('keydown', k); return () => window.removeEventListener('keydown', k); }, []);
  if (!c) return null;
  const liked = likedIds.includes(c._id);
  return (<div className="full" role="dialog" aria-label="Now playing">
    <div className="fullbg" style={{ background: c.artwork ? `url(${c.artwork}) center/cover` : grad(c.title + c.artist) }} />
    <header><button className="icon" onClick={onClose} aria-label="Close"><Icon n="down" size={26} /></button><span>Now playing</span><span style={{ width: 34 }} /></header>
    <div className="fullbody"><Cover track={c} size={320} />
      <div className="fullinfo"><div className="meta"><h2>{c.title}</h2><p>{c.artist}</p></div>
        <button className={'icon' + (liked ? ' liked' : '')} onClick={() => toggleLike(c._id)} aria-label="Like"><Icon n="heart" size={24} on={liked} /></button></div>
      <div className="fullseek"><Seek p={p} /></div><Controls p={p} big />
      <div className="vol big"><Icon n="volume" size={18} /><input type="range" aria-label="Volume" min="0" max="1" step="0.01" value={p.volume} onChange={(e) => p.setVolume(+e.target.value)} style={{ '--v': p.volume * 100 + '%' }} /></div></div></div>);
}
function Player() {
  const p = usePlayer(), { likedIds, toggleLike } = useLib(), c = p.current, [open, setOpen] = useState(false);
  return (<>
    <div className="player"><input className="miniseek" type="range" aria-label="Seek" min="0" max={p.dur || 0} step="0.1" value={Math.min(p.time, p.dur || 0)} disabled={!p.dur} onChange={(e) => p.seek(+e.target.value)} style={{ '--v': p.dur ? (p.time / p.dur) * 100 + '%' : '0%' }} />
      <div className="np">{c ? <><button className="npbtn" onClick={() => setOpen(true)} aria-label="Open full screen player"><Cover track={c} size={56} /><div className="meta"><b>{c.title}</b><span>{c.artist}</span></div></button>
        <button className={'icon' + (likedIds.includes(c._id) ? ' liked' : '')} onClick={() => toggleLike(c._id)} aria-label="Like"><Icon n="heart" on={likedIds.includes(c._id)} /></button></> : <span className="muted">Pick a song to start listening</span>}</div>
      <div className="ctrl"><Controls p={p} /><Seek p={p} /></div>
      <div className="vol"><Icon n="volume" size={18} /><input type="range" aria-label="Volume" min="0" max="1" step="0.01" value={p.volume} onChange={(e) => p.setVolume(+e.target.value)} style={{ '--v': p.volume * 100 + '%' }} /></div></div>
    {open && c && <NowPlaying onClose={() => setOpen(false)} />}</>);
}
function Avatar({ user, size = 36 }) { return <span className="avatar" style={{ width: size, height: size, fontSize: size * 0.42, background: grad(user.name + 'av') }}>{user.name[0].toUpperCase()}</span>; }
function Drawer({ open, onClose }) {
  const { user, logout } = useAuth(), nav = useNavigate(), [stats, setStats] = useState(null);
  useEffect(() => { if (open) api('/auth/stats').then(setStats).catch(() => {}); }, [open]);
  useEffect(() => { const k = (e) => e.key === 'Escape' && onClose(); window.addEventListener('keydown', k); return () => window.removeEventListener('keydown', k); }, []);
  const go = (to) => { onClose(); nav(to); };
  const items = [['user', 'Edit profile', '/profile'], ['clock', 'Listening history', '/history'], ['heart', 'Liked songs & playlists', '/library'], ...(user.role === 'admin' ? [['admin', 'Admin panel', '/admin']] : [])];
  return (<><div className={'scrim' + (open ? ' on' : '')} onClick={onClose} />
    <aside className={'drawer' + (open ? ' on' : '')} aria-hidden={!open} aria-label="Account menu">
      <button className="icon closeX" onClick={onClose} aria-label="Close menu"><Icon n="x" size={18} /></button>
      <div className="dhead"><Avatar user={user} size={72} /><b>{user.name}</b><span>{user.email}</span>{user.role === 'admin' && <em className="chip">Admin</em>}</div>
      {stats && <div className="stats"><div><b>{stats.plays}</b><span>Plays</span></div><div><b>{stats.liked}</b><span>Liked</span></div><div><b>{stats.playlists}</b><span>Playlists</span></div></div>}
      {stats?.topArtist && <p className="top-artist">Most played artist <b>{stats.topArtist}</b></p>}
      <nav className="dmenu">{items.map(([ic, label, to]) => <button key={to} onClick={() => go(to)}><Icon n={ic} size={18} />{label}</button>)}</nav>
      <button className="dlogout" onClick={() => { onClose(); logout(); }}><Icon n="logout" size={18} />Log out</button></aside></>);
}
export default function App() {
  const { user } = useAuth(), { playlists } = useLib(), loc = useLocation(), [menu, setMenu] = useState(false);
  useEffect(() => setMenu(false), [loc.pathname]);
  if (!user) return <Routes><Route path="/register" element={<Auth mode="register" />} /><Route path="*" element={<Auth mode="login" />} /></Routes>;
  return (<div className="app">
    <aside className="side"><div className="logo">Auralis</div>
      <div className="pls"><small>Your playlists</small>{playlists.length ? playlists.map(p => <NavLink key={p._id} to="/library">{p.name}</NavLink>) : <span className="muted">None yet</span>}</div></aside>
    <main className="main"><header className="top"><div className="logo mobile">Auralis</div>
      <nav className="tabs"><NavLink to="/" end>Home</NavLink><NavLink to="/library">Library</NavLink></nav>
      <button className="avatarbtn" onClick={() => setMenu(true)} aria-label="Open account menu"><Avatar user={user} /></button></header>
      <div className="page" key={loc.pathname}><Routes>
        <Route path="/" element={<Guard><Browse /></Guard>} /><Route path="/library" element={<Guard><Library /></Guard>} />
        <Route path="/profile" element={<Guard><Profile /></Guard>} /><Route path="/history" element={<Guard><History /></Guard>} />
        <Route path="/admin" element={<Guard role="admin"><Admin /></Guard>} /><Route path="*" element={<Navigate to="/" />} /></Routes></div></main>
    <Player /><Drawer open={menu} onClose={() => setMenu(false)} /></div>);
}
