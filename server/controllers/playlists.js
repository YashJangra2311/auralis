const Playlist = require('../models/Playlist'), Track = require('../models/Track');
exports.mine = async (req, res, next) => {
  try { res.json(await Playlist.find({ user: req.user._id }).populate('tracks').sort('-createdAt')); } catch (e) { next(e); }
};
exports.create = async (req, res, next) => {
  try { res.status(201).json(await Playlist.create({ name: req.body.name, user: req.user._id })); } catch (e) { next(e); }
};
// Unique twist: auto-built mood playlist
exports.mood = async (req, res, next) => {
  try {
    const tracks = await Track.find({ mood: req.params.mood }).limit(25);
    if (!tracks.length) return res.status(404).json({ message: 'No tracks for that mood' });
    const m = req.params.mood;
    res.status(201).json(await Playlist.findOneAndUpdate({ user: req.user._id, autoMood: m },
      { name: `${m[0].toUpperCase()}${m.slice(1)} mix`, tracks: tracks.map(t => t._id) }, { upsert: true, new: true, setDefaultsOnInsert: true }));
  } catch (e) { next(e); }
};
exports.addTrack = async (req, res, next) => {
  try {
    if (!(await Track.exists({ _id: req.body.trackId }))) return res.status(404).json({ message: 'Track not found' });
    const r = await Playlist.updateOne({ _id: req.params.id, user: req.user._id }, { $addToSet: { tracks: req.body.trackId } });
    if (!r.matchedCount) return res.status(404).json({ message: 'Playlist not found' });
    res.json({ message: 'Added' });
  } catch (e) { next(e); }
};
exports.removeTrack = async (req, res, next) => {
  try {
    const r = await Playlist.updateOne({ _id: req.params.id, user: req.user._id }, { $pull: { tracks: req.params.trackId } });
    if (!r.matchedCount) return res.status(404).json({ message: 'Playlist not found' });
    res.json({ message: 'Removed' });
  } catch (e) { next(e); }
};
exports.remove = async (req, res, next) => {
  try { if (!(await Playlist.deleteOne({ _id: req.params.id, user: req.user._id })).deletedCount) return res.status(404).json({ message: 'Playlist not found' }); res.json({ message: 'Deleted' }); }
  catch (e) { next(e); }
};
