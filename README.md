# Sukoon The Cafe

Sukoon’s public website uses React, Vite, and TypeScript. The homepage uses a stationary Three.js cup and one GSAP ScrollTrigger timeline. Express serves the content API and the built frontend. MongoDB holds the editable content.

## Run locally

Use Node.js 22.18 or later and npm. Copy `.env.example` to `.env` before running the commands.

```sh
npm install
npm run api
```

In a second terminal, run `npm run dev` and open the URL Vite prints. An empty `MONGODB_URI` lets the Express API serve the checked-in preview content.

## Use MongoDB

1. Set `MONGODB_URI` to a MongoDB database, for example `mongodb://127.0.0.1:27017/sukoon`.
2. Run `npm run seed`. The seed inserts missing keys and leaves existing editor changes intact.
3. Set `REQUIRE_DATABASE=true` when the environment should require MongoDB. Restart the API.
4. Check `/api/health` for `"source": "mongodb"`.

Edit the `content` object in the `menu`, `outlets`, `gallery`, and `settings` collections using MongoDB Compass or your existing MongoDB tooling. Match the schemas in `shared/content.ts`. Use `published: false` for draft entries and `rank` for display order. The API validates stored documents before returning them. The seed is also editable in `shared/content.ts`.

Store a confirmed price in integer paise and set `priceVerified: true`. Keep optional outlet fields absent until confirmed. Use HTTPS for map and social links and international format for phone numbers. Put approved local images in `public/media/` and provide their width, height, alt text, and caption.

## Stage a production build

```sh
npm run build
npm start
```

Open `http://127.0.0.1:4173/` or your configured staging URL. For a remote container, set `HOST=0.0.0.0` and use its assigned port. The server handles direct visits to public paths. It returns a permanent redirect from `/services/` to `/about/`.

For the live order tracker, set `LEGACY_TRACKING_URL` to a verified WordPress URL on a separate origin. The example points at today’s WordPress site for separate-origin staging. See [HANDOFF.md](HANDOFF.md) before moving the production domain.

