const mongoose = require('mongoose');
const userSchema = new mongoose.Schema({
  name: { type: String, required: [true, 'Name is required'], trim: true, minlength: 2, maxlength: 40 },
  email: { type: String, required: true, unique: true, lowercase: true, match: [/^\S+@\S+\.\S+$/, 'Invalid email'] },
  password: { type: String, required: true, select: false },
  role: { type: String, enum: ['listener', 'admin'], default: 'listener' },
  likedSongs: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Track' }], // relationship
  refreshToken: { type: String, select: false },
}, { timestamps: true });
module.exports = mongoose.model('User', userSchema);
