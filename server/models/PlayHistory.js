const mongoose = require('mongoose');
const s = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  track: { type: mongoose.Schema.Types.ObjectId, ref: 'Track', required: true },
  playedAt: { type: Date, default: Date.now },
});
s.index({ user: 1, playedAt: -1 });
s.index({ playedAt: -1 });
module.exports = mongoose.model('PlayHistory', s);
