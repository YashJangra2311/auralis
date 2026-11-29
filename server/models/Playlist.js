const mongoose = require('mongoose');
const s = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  name: { type: String, required: true, trim: true, maxlength: 50 },
  tracks: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Track' }],
  autoMood: { type: String, default: null },
}, { timestamps: true });
module.exports = mongoose.model('Playlist', s);
