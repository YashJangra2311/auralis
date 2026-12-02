import { useEffect, useState } from 'react'; import { api } from '../api.js'; import { useAuth, useLib } from '../context.jsx'; import { Icon } from '../Icons.jsx';
import TrackList, { Card, MOODS, grad } from './TrackList.jsx';
const GENRES = ['pop', 'lofi', 'jazz', 'electronic', 'indie'];
const load = (k) => { try { return JSON.parse(localStorage.getItem(k)) || []; } catch { return []; } };
export default function Browse() {
  const { user } = useAuth(), { playlists } = useLib(), KEY = `mb_recent_searches_${user.id}`;
  const [q, setQ] = useState(''), [genre, setGenre] = useState(''), [mood, setMood] = useState(''), [tracks, setTracks] = useState([]), [top, setTop] = useState([]), [mine, setMine] = useState([]), [recent, setRecent] = useState([]);
  const [web, setWeb] = useState([]), [webState, setWebState] = useState('idle'), [searches, setSearches] = useState(() => load(KEY)), [focus, setFocus] = useState(false);
  const save = (list) => { setSearches(list); try { localStorage.setItem(KEY, JSON.stringify(list)); } catch {} };
  const remember = (t) => { t = t.trim(); if (t.length >= 2) save([t, ...searches.filter(x => x.toLowerCase() !== t.toLowerCase())].slice(0, 8)); };
  useEffect(() => { api('/tracks/top').then(setTop).catch(() => {}); api('/tracks/top/mine').then(setMine).catch(() => {}); api('/tracks/recent').then(setRecent).catch(() => {}); }, [playlists]);
  useEffect(() => { const t = setTimeout(() => api(`/tracks?source=local&q=${encodeURIComponent(q)}&genre=${genre}&mood=${mood}`).then(setTracks).catch(() => {}), 250); return () => clearTimeout(t); }, [q, genre, mood]);
  useEffect(() => {
    if (q.trim().length < 2) { setWeb([]); setWebState('idle'); return; }
    setWebState('loading');
    const t = setTimeout(() => api(`/discover?q=${encodeURIComponent(q.trim())}`).then(r => { setWeb(r); setWebState('done'); }).catch(e => { setWeb([]); setWebState(e.message); }), 500);
    return () => clearTimeout(t);
  }, [q]);
  const items = searches.filter(s => s.toLowerCase().includes(q.trim().toLowerCase()) && s.toLowerCase() !== q.trim().toLowerCase());
  const h = new Date().getHours(), hello = h < 12 ? 'Good morning' : h < 18 ? 'Good afternoon' : 'Good evening', filtering = q || genre || mood;
  return (<>
    <div className="searchbox"><Icon n="search" />
      <input className="search" placeholder="Search any song or artist" value={q} onChange={(e) => setQ(e.target.value)} onFocus={() => setFocus(true)} onClick={() => setFocus(true)}
        onBlur={() => { setFocus(false); remember(q); }} onKeyDown={(e) => { if (e.key === 'Enter') { remember(q); setFocus(false); e.target.blur(); } }} />
      {focus && items.length > 0 && <div className="drop" onMouseDown={(e) => e.preventDefault()}>
        <div className="drophead"><b>Recent searches</b><button className="link" onClick={() => save([])}>Clear all</button></div>
        {items.map(s => <div key={s} className="dropitem" onClick={() => { setQ(s); setFocus(false); remember(s); }}><Icon n="clock" size={16} /><span>{s}</span>
          <button aria-label={`Remove ${s}`} onClick={(e) => { e.stopPropagation(); save(searches.filter(x => x !== s)); }}><Icon n="x" size={14} /></button></div>)}</div>}
    </div>
    {q.trim().length >= 2 && <><h2>Results</h2>
      {webState === 'loading' ? <p className="empty">Searching…</p> : webState === 'done' || webState === 'idle' ? <TrackList tracks={web} empty="No songs found for that search." /> : <p className="err">{webState}</p>}</>}
    {!q && <h1>{hello}, {user.name.split(' ')[0]}</h1>}
    <div className="moods">{MOODS.map(m => <button key={m} className={'mood' + (mood === m ? ' on' : '')} style={{ background: grad(m + 'x') }} onClick={() => setMood(mood === m ? '' : m)}>{m}</button>)}</div>
    <div className="chips">{['', ...GENRES].map(g => <button key={g} className={genre === g ? 'on' : ''} onClick={() => setGenre(g)}>{g || 'all genres'}</button>)}</div>
    {!filtering && mine.length > 0 && <><h2>Your top tracks this week</h2><div className="shelf">{mine.map((t, i) => <Card key={t._id} tracks={mine} i={i} />)}</div></>}
    {!filtering && top.length > 0 && <><h2>Trending on Auralis this week</h2><div className="shelf">{top.map((t, i) => <Card key={t._id} tracks={top} i={i} />)}</div></>}
    {!filtering && recent.length > 0 && <><h2>Recently played</h2><div className="shelf">{recent.map((t, i) => <Card key={t._id} tracks={recent} i={i} />)}</div></>}
    <h2>{filtering ? 'In our catalogue' : 'Auralis originals'}</h2><TrackList tracks={tracks} empty="No originals match. Try another search or filter." />
  </>);
}
