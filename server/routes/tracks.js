const r = require('express').Router(), c = require('../controllers/tracks'), { protect, authorize } = require('../middleware/auth');
r.get('/', c.list); r.get('/top', c.top10); r.get('/top/mine', protect, c.myTop);
r.get('/history', protect, c.history); r.delete('/history', protect, c.clearHistory);
r.get('/recent', protect, c.recent); r.get('/liked', protect, c.liked);
r.post('/', protect, authorize('admin'), c.create); r.delete('/:id', protect, authorize('admin'), c.remove);
r.post('/:id/play', protect, c.play); r.post('/:id/like', protect, c.like);
module.exports = r;
