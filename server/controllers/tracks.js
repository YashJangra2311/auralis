const Track = require('../models/Track'), PlayHistory = require('../models/PlayHistory'), User = require('../models/User');
exports.list = async (req, res, next) => {
  try {
    const { q, genre, mood } = req.query, f = {};
    if (q) f.$text = { $search: q };
    if (genre) f.genre = genre.toLowerCase();
    if (mood) f.mood = mood;
    if (req.query.source === 'local') f.source = { $ne: 'itunes' };
    res.json(await Track.find(f).sort('-createdAt').limit(100));
  } catch (e) { next(e); }
};
exports.create = async (req, res, next) => { try { res.status(201).json(await Track.create(req.body)); } catch (e) { next(e); } };
exports.remove = async (req, res, next) => {
  try { if (!(await Track.findByIdAndDelete(req.params.id))) return res.status(404).json({ message: 'Track not found' }); res.json({ message: 'Deleted' }); }
  catch (e) { next(e); }
};
exports.play = async (req, res, next) => {
  try {
    const t = await Track.findByIdAndUpdate(req.params.id, { $inc: { plays: 1 } }, { new: true });
    if (!t) return res.status(404).json({ message: 'Track not found' });
    await PlayHistory.create({ user: req.user._id, track: t._id });
    res.json({ plays: t.plays });
  } catch (e) { next(e); }
};
const join = [
  { $lookup: { from: 'tracks', localField: '_id', foreignField: '_id', as: 'track' } }, { $unwind: '$track' },
];
// AGGREGATION: Top 10 this week
exports.top10 = async (req, res, next) => {
  try {
    res.json(await PlayHistory.aggregate([
      { $match: { playedAt: { $gte: new Date(Date.now() - 7 * 864e5) }, ...(req.mine ? { user: req.user._id } : {}) } },
      { $group: { _id: '$track', weeklyPlays: { $sum: 1 } } },
      { $sort: { weeklyPlays: -1 } }, { $limit: 10 }, ...join,
      { $replaceRoot: { newRoot: { $mergeObjects: ['$track', { weeklyPlays: '$weeklyPlays' }] } } },
    ]));
  } catch (e) { next(e); }
};
// AGGREGATION: recently played, unique, newest first
exports.recent = async (req, res, next) => {
  try {
    res.json(await PlayHistory.aggregate([
      { $match: { user: req.user._id } }, { $sort: { playedAt: -1 } },
      { $group: { _id: '$track', last: { $first: '$playedAt' } } },
      { $sort: { last: -1 } }, { $limit: 10 }, ...join, { $replaceRoot: { newRoot: '$track' } },
    ]));
  } catch (e) { next(e); }
};
exports.like = async (req, res, next) => {
  try {
    if (!(await Track.exists({ _id: req.params.id }))) return res.status(404).json({ message: 'Track not found' });
    const liked = req.user.likedSongs.some(id => id.equals(req.params.id));
    await User.updateOne({ _id: req.user._id }, liked ? { $pull: { likedSongs: req.params.id } } : { $addToSet: { likedSongs: req.params.id } });
    res.json({ liked: !liked });
  } catch (e) { next(e); }
};
exports.liked = async (req, res, next) => {
  try { res.json((await User.findById(req.user._id).populate('likedSongs')).likedSongs); } catch (e) { next(e); }
};
// AGGREGATION: full play history, newest first (each play, with its time)
exports.history = async (req, res, next) => {
  try {
    res.json(await PlayHistory.aggregate([
      { $match: { user: req.user._id } }, { $sort: { playedAt: -1 } }, { $limit: 50 },
      { $lookup: { from: 'tracks', localField: 'track', foreignField: '_id', as: 't' } }, { $unwind: '$t' },
      { $replaceRoot: { newRoot: { $mergeObjects: ['$t', { playedAt: '$playedAt' }] } } },
    ]));
  } catch (e) { next(e); }
};
exports.clearHistory = async (req, res, next) => { try { await PlayHistory.deleteMany({ user: req.user._id }); res.json({ message: 'History cleared' }); } catch (e) { next(e); } };
exports.myTop = (req, res, next) => { req.mine = true; return exports.top10(req, res, next); };
