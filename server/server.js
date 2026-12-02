if (!process.env.RENDER) require('dns').setServers(['8.8.8.8', '1.1.1.1']);
require('dotenv').config();
const express = require('express'), cors = require('cors');
const path = require('path');
const connectDB = require('./config/db');
const { notFound, errorHandler } = require('./middleware/error');

const app = express();

// Allowed websites: the ones listed in CLIENT_URL (comma separated) + any of your own Vercel deployment links
const allowed = (process.env.CLIENT_URL || '').split(',').map(s => s.trim()).filter(Boolean);
const ownVercel = /^https:\/\/auralis-[a-z0-9-]+-yash-3281\.vercel\.app$/;
app.use(cors({ origin: (origin, cb) => cb(null, !origin || allowed.includes(origin) || ownVercel.test(origin)) }));
app.use(express.json());

app.use('/audio', express.static(path.join(__dirname, 'audio')));
app.use('/api/auth', require('./routes/auth'));
app.use('/api/tracks', require('./routes/tracks'));
app.use('/api/discover', require('./routes/discover'));
app.use('/api/playlists', require('./routes/playlists'));
app.use(notFound); app.use(errorHandler);

connectDB().then(() => app.listen(process.env.PORT || 5000, () => console.log('API on', process.env.PORT || 5000)))
  .catch(e => { console.error(e.message); process.exit(1); });