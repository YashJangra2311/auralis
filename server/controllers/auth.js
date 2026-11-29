const bcrypt = require('bcrypt'), jwt = require('jsonwebtoken');
const User = require('../models/User'), Playlist = require('../models/Playlist'), PlayHistory = require('../models/PlayHistory');
const sign = (id) => ({
  accessToken: jwt.sign({ id }, process.env.JWT_ACCESS_SECRET, { expiresIn: '15m' }),
  refreshToken: jwt.sign({ id }, process.env.JWT_REFRESH_SECRET, { expiresIn: '7d' }),
});
const pub = (u) => ({ id: u._id, name: u.name, email: u.email, role: u.role });
const issue = async (user, res, code = 200) => {
  const t = sign(user._id);
  user.refreshToken = await bcrypt.hash(t.refreshToken.slice(-50), 8);
  await user.save({ validateBeforeSave: false });
  res.status(code).json({ ...t, user: pub(user) });
};
exports.register = async (req, res, next) => {
  try {
    const { name, email, password } = req.body;
    if (!password || password.length < 6) return res.status(400).json({ message: 'Password must be at least 6 characters' });
    const user = await User.create({ name, email, password: await bcrypt.hash(password, 10) });
    await issue(user, res, 201);
  } catch (e) { next(e); }
};
exports.login = async (req, res, next) => {
  try {
    const user = await User.findOne({ email: req.body.email }).select('+password');
    if (!user || !(await bcrypt.compare(req.body.password || '', user.password)))
      return res.status(401).json({ message: 'Wrong email or password' });
    await issue(user, res);
  } catch (e) { next(e); }
};
exports.refresh = async (req, res, next) => {
  try {
    const { id } = jwt.verify(req.body.refreshToken, process.env.JWT_REFRESH_SECRET);
    const user = await User.findById(id).select('+refreshToken');
    if (!user || !user.refreshToken || !(await bcrypt.compare(req.body.refreshToken.slice(-50), user.refreshToken)))
      return res.status(401).json({ message: 'Refresh token rejected' });
    await issue(user, res); // rotation
  } catch (e) { next(e); }
};
exports.logout = async (req, res, next) => {
  try { req.user.refreshToken = undefined; await req.user.save({ validateBeforeSave: false }); res.json({ message: 'Logged out' }); }
  catch (e) { next(e); }
};
exports.me = (req, res) => res.json({ user: pub(req.user) });
exports.updateMe = async (req, res, next) => {
  try {
    const { name, email } = req.body;
    if (name !== undefined) req.user.name = name;
    if (email !== undefined) req.user.email = email;
    await req.user.save({ validateModifiedOnly: true });
    res.json({ user: pub(req.user) });
  } catch (e) { next(e); }
};
exports.changePassword = async (req, res, next) => {
  try {
    const { currentPassword, newPassword } = req.body;
    if (!newPassword || newPassword.length < 6) return res.status(400).json({ message: 'New password must be at least 6 characters' });
    const u = await User.findById(req.user._id).select('+password');
    if (!(await bcrypt.compare(currentPassword || '', u.password))) return res.status(400).json({ message: 'Current password is incorrect' });
    u.password = await bcrypt.hash(newPassword, 10);
    await u.save({ validateModifiedOnly: true });
    res.json({ message: 'Password updated' });
  } catch (e) { next(e); }
};
// AGGREGATION: profile stats incl. most-played artist
exports.stats = async (req, res, next) => {
  try {
    const [plays, playlists, top] = await Promise.all([
      PlayHistory.countDocuments({ user: req.user._id }), Playlist.countDocuments({ user: req.user._id }),
      PlayHistory.aggregate([{ $match: { user: req.user._id } },
        { $lookup: { from: 'tracks', localField: 'track', foreignField: '_id', as: 't' } }, { $unwind: '$t' },
        { $group: { _id: '$t.artist', n: { $sum: 1 } } }, { $sort: { n: -1 } }, { $limit: 1 }]),
    ]);
    res.json({ plays, playlists, liked: req.user.likedSongs.length, topArtist: top[0]?._id || null });
  } catch (e) { next(e); }
};
