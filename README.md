# Kundan Sai — Portfolio

Next.js 15 · React 19 · TypeScript · Tailwind CSS · Framer Motion · GSAP · Lenis · Lucide

## Run locally

```bash
npm install
npm run dev        # http://localhost:3000
```

Production check:

```bash
npm run build && npm start
```

## Deploy (Vercel, about 2 minutes)

1. Push this folder to a new GitHub repository.
2. Go to vercel.com → **Add New → Project** → import the repository. Framework preset is detected as Next.js; keep the defaults.
3. Add one environment variable: `NEXT_PUBLIC_SITE_URL` = your final URL (for example `https://kundansai.vercel.app`).
4. Click **Deploy**.

Netlify and Cloudflare Pages also work with their Next.js support. Any Node host works with `npm run build && npm start`.

## Where to edit things

| What | File |
| --- | --- |
| Email, GitHub, LinkedIn, university, minor | `src/lib/data.ts` → `PROFILE` |
| Skills | `src/lib/data.ts` → `SKILL_GROUPS` |
| Projects (text, tags, repo links) | `src/lib/data.ts` → `PROJECTS` |
| Gallery frames and captions | `src/lib/data.ts` → `FRAMES` |
| Photos | `public/images/` |

### Add a verified repository link to a project

In `PROJECTS`, add a `repo` (and optionally `demo`) to that project. Until one is set, the project links to your GitHub profile instead of a guessed URL.

```ts
{ n: "01", id: "railsync", title: "RailSync", /* ... */ repo: "https://github.com/fleetum911-png/<exact-repo-name>" }
```

### Add a video to the Creative gallery

Put the file in `public/videos/` and add a frame with `video: "/videos/my-edit.mp4"` (use a poster image as `src`). The lightbox plays it.

## Notes

- The order book in the Markets section is a client-side simulation with sample data. It is labelled as such on the page and is not exchange data.
- Respects `prefers-reduced-motion`: smooth scrolling, the intro curtain, marquee and order-book auto-run are all disabled or paused.
# Portfolio
