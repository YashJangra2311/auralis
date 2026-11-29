# Auralis – Spotify clone (MERN)
## Run
1. `cd server && cp .env.example .env` (edit secrets/Mongo URI) → `npm i` → `npm run seed` → `npm run dev`
2. `cd client && npm i && npm run dev` → open http://localhost:5173
3. Admin login after seeding: admin@musicbox.dev / admin123 (new signups are always `listener`)
## Rubric map
- MVC backend: models / controllers / routes / middleware / config
- .env not committed (.gitignore); bcrypt + JWT access (15m) & refresh (7d, rotated, hashed in DB)
- Protected routes (`protect`) + RBAC (`authorize('admin')` on add/delete track)
- Schemas with validation; relationships: Playlist→User/Track, User.likedSongs→Track, PlayHistory→User/Track
- Aggregations: Top 10 this week (`/api/tracks/top`), Recently played (`/api/tracks/recent`)
- Indexes: text(title,artist), (mood,genre), (user,playedAt), (playedAt)
- Central error middleware with 400/401/403/404/409/500
- React: routing, controlled forms, Context API (Auth + Player), protected pages, HTML audio player
- Unique twist: one-tap mood playlists (`POST /api/playlists/mood/:mood`) + Top 10 chart
## Postman: import `postman/musicbox.postman_collection.json`
