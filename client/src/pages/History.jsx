import { useEffect, useState } from 'react'; import { api } from '../api.js'; import { useLib } from '../context.jsx'; import TrackList from './TrackList.jsx';
export default function History() {
  const [t, setT] = useState(null), { toast } = useLib();
  const load = () => api('/tracks/history').then(setT).catch(() => setT([]));
  useEffect(() => { load(); }, []);
  return (<><h1>Listening history</h1>
    {t && t.length > 0 && <button className="link" onClick={async () => { await api('/tracks/history', 'DELETE'); toast('History cleared'); load(); }}>Clear history</button>}
    {t && <TrackList tracks={t} empty="Songs you play will appear here." />}</>);
}
