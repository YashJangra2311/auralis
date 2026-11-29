const mongoose = require('mongoose');
const MOODS = ['happy', 'chill', 'focus', 'workout', 'sad'];
const trackSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true },
  artist: { type: String, required: true, trim: true },
  genre: { type: String, required: true, lowercase: true },
  mood: { type: String, required: true, enum: MOODS },
  audioUrl: { type: String, required: true, match: [/^https?:\/\//, 'audioUrl must be a URL'] },
  plays: { type: Number, default: 0 },
  artwork: { type: String },
  source: { type: String, enum: ['local', 'itunes'], default: 'local' },
  externalId: { type: String },
}, { timestamps: true });
trackSchema.index({ title: 'text', artist: 'text' }); // INDEX: search
trackSchema.index({ mood: 1, genre: 1 });              // INDEX: filters
trackSchema.index({ externalId: 1 }, { unique: true, sparse: true }); // INDEX: no duplicate imports
module.exports = mongoose.model('Track', trackSchema);
