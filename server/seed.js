require('dns').setServers(['8.8.8.8', '1.1.1.1']);
require('dotenv').config();
const fs = require('fs'), path = require('path');
const mongoose = require('mongoose'), bcrypt = require('bcrypt');
const Track = require('./models/Track'), User = require('./models/User'), Playlist = require('./models/Playlist'), PlayHistory = require('./models/PlayHistory');
const moods = ['happy', 'chill', 'focus', 'workout', 'sad'], genres = ['pop', 'lofi', 'jazz', 'electronic', 'indie'];
const titles = [['Sunrise Drive', 'Golden Hour', 'Paper Planes'], ['Rainy Window', 'Slow Tea', 'Moonlit Study'], ['Deep Work', 'Quiet Circuit', 'Blue Notes'],
  ['Overdrive', 'Final Lap', 'Pulse Engine'], ['Empty Platform', 'Late Letters', 'Fading Lights']];
const artists = ['Nova Ray', 'Kite & Co', 'Aarav Sen', 'Luna Park', 'The Static Bloom', 'Mira Vale'];
(async () => {
  await mongoose.connect(process.env.MONGO_URI);
  const base = process.env.API_URL || `http://localhost:${process.env.PORT || 5000}`;
  const tracks = Array.from({ length: 15 }, (_, i) => {
    const n = String(i + 1).padStart(2, '0'), ext = fs.existsSync(path.join(__dirname, 'audio', `track-${n}.mp3`)) ? 'mp3' : 'wav';
    return { title: titles[i % 5][Math.floor(i / 5)], artist: artists[(i * 2 + 1) % 6], genre: genres[i % 5], mood: moods[i % 5], audioUrl: `${base}/audio/track-${n}.${ext}` };
  });
  await Promise.all([Track.deleteMany(), Playlist.deleteMany(), PlayHistory.deleteMany()]);
  await Track.insertMany(tracks);
  await User.deleteOne({ email: 'admin@musicbox.dev' });
  await User.create({ name: 'Admin', email: 'admin@musicbox.dev', password: await bcrypt.hash('admin123', 10), role: 'admin' });
  console.log('Seeded. Admin: admin@musicbox.dev / admin123'); process.exit();
})();
