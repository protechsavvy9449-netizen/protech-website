# ProTechSavvy — Step 3: Foundation layer

Drop-in files for the refactor. **Nothing renders yet and nothing is deleted.**
After installing this, your site must look exactly as it does today.

---

## 1. Copy files in

Merge this folder into your project root:

```
tsconfig.json          -> project root (new)
vite.config.ts         -> project root (replaces vite.config.js — delete the old one)
.env.example           -> project root, then copy to .env
src/vite-env.d.ts
src/config/            (env.ts, routes.ts, site.ts)
src/lib/               (slug.ts, dom.ts, http.ts, format.ts)
src/styles/            (tokens.css, reset.css, animations.css, index.css)
src/components/ui/icons/  (Icon.tsx, index.tsx)
```

Your existing `src/App.jsx` and `src/main.jsx` stay exactly where they are.

## 2. Install

```bash
npm i -D typescript @types/react @types/react-dom
npm i @tanstack/react-query
```

`@tanstack/react-query` isn't used until Step 5. Installing now avoids a second stop.

## 3. Create `.env`

```bash
cp .env.example .env
```

## 4. Wire in the stylesheet

Add one line to `src/main.jsx` — see `snippets/main-jsx-import.txt`:

```js
import "./styles/index.css";
```

## 5. Move the fonts into HTML

- Paste the tags from `snippets/index-html-head.html` into the `<head>` of `index.html`
- Delete the `FontLoader` function from `App.jsx`
- Remove `<FontLoader />` from `InnerApp`

## 6. Verify

```bash
npx tsc --noEmit     # must be clean
npm run dev          # site must look IDENTICAL to before
```

If `tsc` complains about `App.jsx`, check that `allowJs: true` is in `tsconfig.json`. Your existing JSX is not type-checked yet — that's intentional.

---

## Why each folder exists

| Folder | Purpose | Never put here |
| --- | --- | --- |
| `config/env.ts` | The only file allowed to read `import.meta.env` | Business logic, secrets |
| `config/routes.ts` | Every URL is built here | Components, fetch calls |
| `config/site.ts` | Company facts (phone, email, offices) | Marketing copy |
| `lib/` | Pure functions, no React, no `src/` imports | Anything app-aware |
| `styles/` | Tokens, reset, keyframes | Component or feature rules |
| `components/ui/icons/` | Presentational SVGs | Data, business rules |

**Import rule going forward:** a feature may import from `components/`, `hooks/`, `lib/`, `api/`, `config/`, `models/` freely — but from another feature *only* via that feature's `index.ts`.

---

## What this replaces in App.jsx

| Old | New |
| --- | --- |
| `import.meta.env.BASE_URL` × ~10 inline | `asset()` from `config/env.ts` |
| `navigate("gifting")` string map | `routes.gifting()` |
| Contact details × ~6 (inconsistent) | `site.contact` |
| `slugify` + `catSlug` (identical) | `slug.ts` |
| `window.scrollTo` / `getElementById` | `dom.ts` (SSR-safe) |
| `:root` + reset inside the `CSS` string | `tokens.css` + `reset.css` |
| All `@keyframes` | `animations.css` |
| `Ic` + 45 `IcX` components | `components/ui/icons` |
| `FontLoader` component | `<link>` in `index.html` |

**Temporary duplication is expected.** The `CSS` string in `App.jsx` still contains its own `:root` and reset. Values are identical, so nothing shifts. The originals get removed in Step 4.

---

## One open decision

`reset.css` keeps `button:focus { outline: none; }` verbatim, which removes the
keyboard focus ring from every button on the site. That's a real accessibility
gap, but fixing it is a visible change, so it's left as-is.

A `:focus-visible` rule sits commented out directly beneath it. Uncommenting is
invisible to mouse users and only shows during keyboard navigation. Recommended,
but your call.

---

## Next: Step 4 — layout layer

`SiteHeader`, `SiteFooter`, `TopBar`, `Ticker`, and the three layouts.
That step removes your three duplicate footers and the chrome currently
inlined inside `CourseDetailPage`.

---

## Blog: pointing `getPosts` at the real content source

`/blog` (plus the single-category section appended to `/training`)
currently renders from **mock data** (`src/data/mockPosts.ts` — 7 Training
posts, 1 Gifting post as of 2026-09) because neither the `training` nor
`gifting` category exists yet in WordPress, so every live fetch
legitimately returns zero posts.

Everything reads through one module, `src/lib/posts.ts`
(`getPosts({ category, limit, page })` / `getPost({ category, slug })`), so
switching to live content is a two-step change with no component edits:

1. **In WordPress admin** (Posts → Categories), create a category with
   exactly this slug for each section in `src/config/blog.js`'s
   `BLOG_SECTIONS` you want live — currently `training` and `gifting`.
   Publish at least one post per category so the empty state has
   something to replace; a category with zero posts still resolves (not
   an error), it's just treated as "no posts" the same as before.
2. **In `.env`**, add:
   ```
   VITE_USE_MOCK_POSTS=false
   ```
   (Vite only reads `.env` at startup — restart `npm run dev` after
   changing it.) `src/config/env.ts`'s `USE_MOCK_POSTS` flag flips, and
   `lib/posts.ts` switches from `src/data/mockPosts.ts` to the real fetch
   in `src/api/posts.js` (WordPress's standard `wp/v2` REST API, filtered
   by category slug, with `_embed=author,wp:featuredmedia`).

No other file needs to change. The mock data's shape (`Post`/`PostSummary`
in `src/types/posts.ts`) is exactly what `api/posts.js`'s `mapPost` produces
from a live WP response, so every component (`PostCard`, `CategorySection`,
the post detail page) already renders either source identically.

**What happens to the mock posts themselves once this flips:** nothing
migrates automatically — `mockPosts.ts` simply stops being read once
`USE_MOCK_POSTS` is false, categories exist, and WP returns at least one
post for a given category (see `getPosts` in `lib/posts.ts`: it only reads
`mockPosts.ts` at all when `USE_MOCK_POSTS` is true). Any mock post you
want to keep publishing — including the two training/gifting posts added
2026-09 — has to be **re-entered as a real WordPress post** in the
matching category, with the same slug if you want its URL
(`/blog/<category>/<slug>`) to keep working rather than redirect or 404.
`mockPosts.ts`'s `content` field is already the exact HTML WP's post
editor would store, so it can be pasted into WP's HTML/code editor view
directly rather than retyped by hand.

**Resilience already in place once live:**
- 8s timeout + 2 retries with exponential backoff (`src/api/constants.js`'s
  `REQUEST_TIMEOUT_MS`/`RETRY`), reused from the existing lead-form fetch
  client.
- Last-good-response caching in `localStorage` (`lib/posts.ts`) — if a live
  fetch fails after retries, the most recent successful response for that
  category is served instead of an error screen, with a console-only log
  of the real failure.
- A true `ErrorState` (with a working "Try Again" button) only ever
  appears when there's no cache to fall back to — typically just the very
  first load if WordPress is unreachable.
- `scripts/generate-sitemap.mjs` and `scripts/generate-rss.mjs` both fetch
  blog posts from WordPress at build time first (best-effort — a failure
  there never fails the build), and both fall back to `mockPosts.ts` if
  the live fetch returns zero posts, so `dist/sitemap.xml` and
  `dist/rss.xml` always have blog content, from whichever source is
  actually live.
