# Travel Diaries

A Pinterest-inspired travel storytelling frontend, built with React, Vite, Tailwind CSS, React Router, and Framer Motion. Frontend-only — all data is local/mock and persisted to `localStorage` where relevant, structured so a real backend can be swapped in later.

## Getting started

```bash
npm install
npm run dev       # start the dev server
npm run build     # production build to /dist
npm run preview   # preview the production build
```

## What's inside

- **12 fully-routed pages**: Home, Explore, Destinations, Diary Details, Create/Write Diary, My Diaries, Saved, Profile, Login, Register, About, Contact.
- **Mock data** in `src/data/` — 16 travel diaries, 16 destinations, 8 travelers, and seed comments. Swap this folder for real API calls later.
- **Global state** in `src/context/AppContext.jsx` — likes, saves, follows, comments, login simulation, and user-authored diaries (drafts + published), all persisted via `useLocalStorage`.
- **Reusable components** in `src/components/` — DiaryCard, DiaryMasonryGrid, Navbar, Footer, LikeButton, SaveButton, ShareModal, CommentSection, PhotoGallery + Lightbox, Timeline, BudgetCard, TravelTipCard, and more.
- **Design tokens** live in `tailwind.config.js` (paper/ink/amber/teal/clay palette, Fraunces + Inter type).

## Connecting a real backend later

Replace the functions in `src/data/*.js` with API calls (e.g. `fetch`/React Query), and swap the `localStorage`-backed logic in `AppContext.jsx` for real auth/session and persistence calls. Component code doesn't need to change since everything reads from these two layers.
