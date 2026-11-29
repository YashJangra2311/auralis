const r = require('express').Router(), c = require('../controllers/playlists'), { protect } = require('../middleware/auth');
r.use(protect);
r.get('/', c.mine); r.post('/', c.create); r.post('/mood/:mood', c.mood);
r.post('/:id/tracks', c.addTrack); r.delete('/:id/tracks/:trackId', c.removeTrack); r.delete('/:id', c.remove);
module.exports = r;
