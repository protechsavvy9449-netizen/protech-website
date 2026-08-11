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
