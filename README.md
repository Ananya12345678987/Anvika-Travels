## Live demo

- Website: https://anvika-travels.vercel.app
- API: https://anvika-travels.onrender.com/api/health

The API runs on Render's free plan, so the first visit after a quiet period can take
about a minute to load.

Demo login: `ananyarao@seed.traveldiaries.example` / `password123`
# Travel Diaries

A travel storytelling site: people write up their trips with photos, day-by-day stories,
budgets and tips, and read, like, save and comment on each other's journeys.

- **frontend/** React, Vite, Tailwind CSS, React Router, Framer Motion
- **backend/** Node, Express, MongoDB (Mongoose), JWT login, Multer image uploads

## Run it locally

You need Node 20+ and a MongoDB connection string (a free MongoDB Atlas cluster works).

### 1. Backend

```bash
cd backend
npm install
cp .env.example .env      # then fill in MONGODB_URI and JWT_SECRET
npm run seed              # optional: loads demo travelers, diaries and comments
npm run dev               # http://localhost:5000  (check /api/health)
```

Demo accounts created by the seed all use the password `password123`,
for example `ananyarao@seed.traveldiaries.example`.

### 2. Frontend

```bash
cd frontend
npm install
cp .env.example .env      # VITE_API_URL points at the backend
npm run dev               # http://localhost:5173
```

On Windows PowerShell use `copy .env.example .env` instead of `cp`.

## How the pieces connect

| Frontend | Talks to | Backend |
|---|---|---|
| `src/utils/api.js` | every request, adds the login token | `server.js` routes |
| `src/context/AppContext.jsx` | login, diaries, likes, saves, follows | `/api/auth`, `/api/diaries`, `/api/users` |
| `src/components/CommentSection.jsx` | comments | `/api/comments` |
| `src/pages/CreateDiary.jsx`, `Register.jsx`, `Profile.jsx` | image uploads | `/api/upload` |
| `src/utils/mappers.js` | converts backend data into the shape the UI uses | models in `backend/models` |

## Useful scripts

- `npm run seed` (backend): reload the demo data. Only touches demo accounts, never real users.
- `node scripts/check-images.mjs` (frontend): lists image URLs in `src/data` that no longer load.

## Deploying

1. **Database:** in MongoDB Atlas, Network Access, allow `0.0.0.0/0`.
2. **Backend (e.g. Render):** root directory `backend`, build `npm install`, start `npm start`.
   Set `MONGODB_URI`, `JWT_SECRET` and `CLIENT_URL` (your frontend's address) as environment variables.
   Uploaded images are saved on the server's disk, which is wiped on every redeploy on free
   hosting. Move uploads to a service like Cloudinary before relying on this in production.
3. **Frontend (e.g. Vercel or Netlify):** root directory `frontend`, build `npm run build`,
   output `dist`. Set `VITE_API_URL` to `https://<your-backend>/api`.
   Add a rewrite of all paths to `/index.html` so refreshing a page such as `/explore` works.
