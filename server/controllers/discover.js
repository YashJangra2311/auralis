const Track = require('../models/Track');
const moodFor = (g = '') => {
  g = g.toLowerCase();
  if (/rock|metal|hip|rap|dance|electronic|house|techno/.test(g)) return 'workout';
  if (/classical|jazz|instrumental|new age/.test(g)) return 'focus';
  if (/pop|bollywood|latin|reggae|country/.test(g)) return 'happy';
  if (/blues|singer|soul|r&b|alternative|indie/.test(g)) return 'sad';
  return 'chill';
};
// Search iTunes, save results into our own Track collection (so likes, playlists and charts work), return DB documents
exports.search = async (req, res, next) => {
  try {
    const q = (req.query.q || '').trim();
    if (q.length < 2) return res.json([]);
    const url = 'https://itunes.apple.com/search?' + new URLSearchParams({ term: q, media: 'music', entity: 'song', limit: '24', country: 'IN' });
    const r = await fetch(url, { signal: AbortSignal.timeout(8000) });
    if (!r.ok) throw Object.assign(new Error('iTunes is not responding'), { status: 502 });
    const songs = ((await r.json()).results || []).filter(s => s.previewUrl && s.trackName);
    if (!songs.length) return res.json([]);
    const ids = songs.map(s => `itunes:${s.trackId}`);
    await Track.bulkWrite(songs.map((s, i) => ({
      updateOne: {
        filter: { externalId: ids[i] },
        update: {
          $set: { title: s.trackName, artist: s.artistName, genre: (s.primaryGenreName || 'music').toLowerCase(), audioUrl: s.previewUrl, artwork: (s.artworkUrl100 || '').replace('100x100', '400x400') },
          $setOnInsert: { mood: moodFor(s.primaryGenreName), source: 'itunes', plays: 0 },
        },
        upsert: true,
      },
    })));
    const docs = await Track.find({ externalId: { $in: ids } });
    res.json(ids.map(id => docs.find(d => d.externalId === id)).filter(Boolean));
  } catch (e) {
    if (e.name === 'TimeoutError' || e.name === 'TypeError') { e.status = 502; e.message = 'Could not reach iTunes. Check your internet connection.'; }
    next(e);
  }
};
