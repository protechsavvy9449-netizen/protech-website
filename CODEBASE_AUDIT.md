# ProtechSavvy Codebase Audit

**Scope:** `c:\Users\Pillu\Desktop\protechsavvy\protechsavvy` (the active git repo — origin `https://github.com/phalguni-m/protechsavvy`, branch `main`, 2 commits: `5bef523 Initial commit`, `e20d761 updated`).

**Method:** Full read of `src/App.jsx` (4331 lines) in chunks, full read of every file under `src/config/`, `src/lib/`, `src/components/ui/icons/`, `src/styles/`, plus `package.json`, `vite.config.js`, `tsconfig.json`, `eslint.config.js`, `index.html`, `.gitignore`, `README.md`, `ICON_MAP.md`. Cross-checked against `git log`/`git diff`/`git status`, and against the two sibling copies on disk (`../protechsavvy-backup/protechsavvy`, same repo/commit with different uncommitted edits; `../original`, a raw pre-refactor snapshot of `App.jsx` kept outside git).

**No code was modified during this audit.**

---

## 0. The one-sentence version

This project is **mid-migration**: a new, well-designed TypeScript foundation layer (`src/config/`, `src/lib/`, `src/components/ui/icons/`, `src/styles/`) has been built and committed to the working tree, but **nothing in `src/App.jsx` has been switched over to use it yet**. `App.jsx` is a 4331-line monolith containing its own duplicate copy of everything the new layer replaces (icons, CSS tokens/reset/keyframes, font loading, slugify, contact info, `import.meta.env` reads). Right now the app **works and renders correctly** because the old code is still fully intact — the risk is entirely in the *next* step (wiring the new layer in), not in the current state.

There is also one live, already-shipped bug unrelated to the migration (broken favicon, §1) and one unresolved config discrepancy between this working copy and its backup sibling (§2) that should be resolved before any further work.

---

## 1. Broken favicon reference (live bug, not migration-related)

**Files involved:** `index.html:5`, `public/` (directory listing), git commit `e20d761`.

**What happens:** `index.html` line 5 contains:
```html
<link rel="icon" type="image/svg+xml" href="/favicon.svg" />
```
but `public/favicon.svg` was **deleted** in commit `e20d761` ("updated") along with `public/icons.svg`, and never replaced. `public/` currently contains only: `andortech.png, gbitcia.png, hexaware.png, jll.png, linkdin.png, logo.png, nineleaps.png, nutanix.png, target.png, wayfair.png`. No SVG files at all.

**Why it happens:** The commit that removed the two SVGs did not update the `<link>` tag that references one of them. Likely an oversight during a public-asset cleanup pass.

**Dependencies:** None — this is a single static asset reference in the HTML shell, unrelated to React/build tooling.

**Components affected:** Every page (it's in the document `<head>`, loaded once). Purely cosmetic — browsers silently fail to load a missing favicon and show a default/blank tab icon. No functional breakage, no console error surfaced to users (though it does 404 in the network tab).

**Difficulty:** Trivial (5 minutes). Either restore `public/favicon.svg` (check `git show 5bef523:public/favicon.svg` — it existed in the initial commit) or remove the `<link>` tag if the icon is intentionally gone.

**What could break:** Nothing. This is a strictly additive/corrective fix.

---

## 2. `vite.config.js` deploy-path mismatch between working copy and backup

**Files involved:** `vite.config.js` (both `protechsavvy/` and `protechsavvy-backup/protechsavvy/`), `tsconfig.json` (same pair).

**What happens:** The last commit (`e20d761`) set `base: '/app/'` in `vite.config.js`. The **backup copy** on disk still has `base: '/app/'` (matches the commit). The **working copy** you're currently in has an **uncommitted** change to `base: '/'` (confirmed via `git diff HEAD -- vite.config.js`). Additionally, the working copy's `tsconfig.json` has an extra `"ignoreDeprecations": "6.0"` compiler option that the backup's `tsconfig.json` lacks.

**Why it happens:** Unclear from the repo alone — this looks like two people/sessions independently editing the same repo checkout (one prepping for a root-path deploy, one for a `/app/` subpath deploy), without pushing/syncing. The backup directory's name and matching-but-stale state suggests it may have been copied *before* the `base` edit was made in the working copy, or the two are diverging development snapshots.

**Dependencies:** `vite.config.js`'s `base` value affects every generated asset URL in the production build (`dist/`), and interacts directly with `src/config/env.ts`'s `BASE_URL`/`asset()` (which reads `import.meta.env.BASE_URL`, itself derived from this `base` setting) and with `index.html`'s and `App.jsx`'s ~17 raw `${import.meta.env.BASE_URL}...` asset URLs (see §4).

**Components affected:** Every image/logo reference site-wide if deployed with the wrong base path (broken images in production), plus any future router `basename` configuration.

**Difficulty:** Trivial to fix once you know the *intended* deploy target (root domain vs. `/app/` subpath) — but this is a **decision, not a code change**, and guessing wrong will silently break every asset URL in production.

**What could break:** If you commit `base: '/'` but the app is actually deployed under a `/app/` subpath (or vice versa), every `<img src>` built from `import.meta.env.BASE_URL` (logo, all gifting client logos, etc.) will 404 in production while working fine in local dev (`npm run dev` always serves from `/`, so this class of bug is invisible until you build+deploy).

**Recommendation:** Resolve this **before** touching anything else — confirm the real deploy target with whoever owns hosting, commit the correct `base`, and reconcile (or discard) the backup copy so there's a single source of truth.

---

## 3. The Step-3 foundation layer exists but is completely unwired

This is the big one, and it's not really "an issue" so much as "the state of an in-progress refactor" — but it's the central fact governing every recommendation below, so it's documented as one item.

**Files involved (new, untracked in git, present on disk):**
- `src/config/env.ts`, `src/config/routes.ts`, `src/config/site.ts`
- `src/lib/dom.ts`, `src/lib/format.ts`, `src/lib/http.ts`, `src/lib/slug.ts`
- `src/components/ui/icons/Icon.tsx`, `src/components/ui/icons/index.tsx`
- `src/styles/tokens.css`, `src/styles/reset.css`, `src/styles/animations.css`, `src/styles/index.css`
- `src/vite-env.d.ts`, `tsconfig.json`
- `ICON_MAP.md`, `README.md` (rewritten to describe this step)

**File that should consume them but doesn't:** `src/App.jsx` (4331 lines, still 100% untouched by the migration).

**Why it happens:** This is intentional, incremental refactor methodology (the README explicitly says "Nothing renders yet and nothing is deleted... After installing this, your site must look exactly as it does today"). The new files were added as a foundation layer in isolation, verified not to change any behavior (because nothing imports them yet), and the actual cutover was deliberately deferred to a later step. This audit is being run at exactly that checkpoint — foundation laid, cutover not started.

**Dependencies:** `main.jsx` already imports `./styles/index.css` (this one wire-up *did* happen — see `src/main.jsx:3`), so `styles/index.css` → `tokens.css`/`reset.css`/`animations.css` **are live in the page today, in addition to** `App.jsx`'s own inline `:root`/reset/`@keyframes` block inside its `CSS` template string. This is currently harmless because the READMEs' authors copied the values verbatim (confirmed identical byte-for-byte on inspection), so both the CSS file and the inline string apply the same rules redundantly — but it means there are **two sources of truth for design tokens right now**, and any future change to one without the other will cause silent visual drift.

**Components affected:** Every single component in `App.jsx`, transitively, since all of them consume the CSS custom properties (`var(--navy)`, etc.), all of them use the local `Ic`/`IcXxx` icons, most of them touch `import.meta.env.BASE_URL` directly or contain inline contact strings.

**Difficulty:** The foundation itself required real design work and is done. The *remaining* migration work (detailed as a roadmap in §8) is mechanical but large in surface area — not hard per-change, but there are hundreds of call sites across a single enormous file, so the main risk is scale and regression-surface, not conceptual difficulty.

**What could break:** Nothing yet — today's app behavior is 100% governed by `App.jsx`'s own code. The risk is entirely forward-looking: once cutover begins, every replaced call site is a chance to introduce a visual or functional regression in a file with no component-level tests and no visual regression tooling in place (see §9).

---

## 4. `import.meta.env.BASE_URL` used directly instead of `config/env.ts`'s `asset()`

**Files involved:** `src/App.jsx` (17 call sites), `src/config/env.ts` (the intended replacement, already written).

**Exact locations:**
| Line(s) | Context |
|---|---|
| 788, 789 | `TrainingNavMenu` — `trainingHref`/`catalogHref` link targets |
| 1068 | `Nav` — logo `<img src>` |
| 1363 | `Footer` — logo `<img src>` |
| 2120 | `CourseDetailPage`'s inline nav — logo `<img src>` |
| 2240 | `CourseDetailPage`'s inline footer — logo `<img src>` |
| 2656 | `const BASE = import.meta.env.BASE_URL;` — declared, then **never used** (dead code, see §7) |
| 2658–2666 | `GIFT_CLIENTS` array — 9 separate logo URLs (nutanix, wayfair, hexaware, andortech, gbitcia, jll, linkdin, nineleaps, target), each re-reading `import.meta.env.BASE_URL` directly instead of using the `BASE` const declared two lines above or `asset()` |
| 2704 | `GiftNav` — logo `<img src>` |
| 3030 | `GiftFooter` — logo `<img src>` |
| 3216, 3265 | `TrainingSubNav` — "Open/View in full catalog" link hrefs |

**Why it happens:** Same as §3 — `config/env.ts` was written to be the *only* module allowed to read `import.meta.env` going forward, but no call site has been migrated to import `asset()` from it yet.

**Dependencies:** `config/env.ts`'s `asset()` behavior (`BASE_URL + filename, minus any leading slash on the filename`) needs to be verified as byte-identical to the current `${import.meta.env.BASE_URL}filename` string interpolation pattern used everywhere in `App.jsx` — a quick read confirms it is, **provided every filename passed to `asset()` does not already start with the base path itself** (i.e., don't double-prefix). Also depends on §2 being resolved first, since `BASE_URL`'s actual value depends on `vite.config.js`'s `base`.

**Components affected:** `TrainingNavMenu`, `Nav`, `Footer`, `CourseDetailPage`, `GiftNav`, `GiftFooter`, `TrainingSubNav` — i.e., every page indirectly, since `Nav`/`Footer`/`TopBar` are shared.

**Difficulty:** Low per-call-site (mechanical find/replace: `` `${import.meta.env.BASE_URL}x` `` → `` asset("x") ``), but 17 sites across 8 components, each needing a visual check (logo/link still resolves) after the swap.

**What could break:** If any filename in these 17 call sites has a leading slash already (none appear to, based on the grep results — all are bare filenames like `"logo.png"`), the swap is safe. Worth double-checking the two link-building call sites (788–789, 3216, 3265) specifically, since they build route-like paths (`"training"`, `"catalog"`) rather than image filenames — `asset()` is documented as being for `/public` files specifically, so using it for these navigation hrefs is a *slight* misuse of intent (they're really route-adjacent static links, not asset files) even though it happens to produce the correct string today. Recommend routing these through `config/routes.ts` instead once that's wired in (see §6), not through `asset()`.

---

## 5. Duplicate `slugify`/`catSlug` functions

**Files involved:** `src/App.jsx:2599` (`slugify`), `src/App.jsx:3939` (`catSlug`), `src/lib/slug.ts` (the intended replacement, already written).

**What happens:** Two functions, ~1340 lines apart, with different names but **character-for-character identical bodies**:
```js
(s) => s.toLowerCase().replace(/&/g, "and").replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "")
```
`slugify` is called at `App.jsx:2726` and `2757` (both inside `GiftNav`, building external category/item links). `catSlug` is called at `App.jsx:4228` (inside `FullCatalogPage`, building in-page anchor IDs like `cat-${catSlug(cat.name)}`).

**Why it happens:** Classic copy-paste-and-rename drift — two different pages needed the same slugification logic, and instead of sharing a function, each page (or each contributor) wrote/copied its own.

**Dependencies:** `src/lib/slug.ts`'s `slugify()` export is verified byte-identical in logic to both. `pad2()` (also in `slug.ts`) doesn't yet have a confirmed App.jsx counterpart — worth checking `FullCatalogPage`'s section-index rendering for a manual zero-padding pattern during migration.

**Components affected:** `GiftNav`, `FullCatalogPage` only.

**Difficulty:** Trivial — delete both local definitions, `import { slugify } from "@/lib/slug"`, update the 3 call sites (2 for `slugify`, 1 for `catSlug` → `slugify`).

**What could break:** Nothing, given the confirmed byte-identical logic — this is one of the lowest-risk changes in the whole migration and a good first commit (see roadmap).

---

## 6. `/course` is a single stateful route with no URL identity — doesn't match `config/routes.ts`

**Files involved:** `src/App.jsx:4277–4322` (`InnerApp`, holds `course` state and the `navigate` wrapper), `src/App.jsx:4317` (`<Route path="/course" .../>`), `src/config/routes.ts:16` (`course: (slug) => \`/courses/${slug}\``) and `:33` (`routePatterns.course = "/courses/:slug"`).

**What happens:** Every "view course" action across the app calls `navigate("course", extra)` (call sites include ~920, ~1734, ~3800, ~4088, and inside `TrainingNavMenu`/`FullCatalogPage`/`TrainingSubNav` item clicks). `InnerApp`'s `navigate` wrapper (App.jsx:4291–4297) intercepts the `"course"` key, stashes the clicked course object into **React state** (`setCourse(extra)`), and then always routes to the **same static URL**, `/course` — never a per-course path. `CourseDetailPage` then reads whichever course object happens to be in state.

`config/routes.ts` already defines the *intended* future shape: `routes.course(slug)` → `/courses/${slug}`, plus a route pattern `/courses/:slug` for `<Route path>`. Nothing in `App.jsx` produces or consumes a slug param today, so this config is currently aspirational/unusable as-is.

**Why it happens:** This is the README's explicitly-named example of "the old stateful /course route" — a known, already-identified target for the routing layer, not a newly discovered bug. It predates the current refactor.

**Dependencies:** Fixing this properly requires: (a) each course object having a stable slug (does the course data model have one today? — not confirmed by this audit; likely needs to be derived via `slugify(course.name)` or added as a data field), (b) `<Route path="/course">` becoming `<Route path="/courses/:slug">` reading `useParams()`, (c) `CourseDetailPage` fetching/looking up the course by slug instead of receiving it as a prop from parent state, (d) every `navigate("course", extra)` call site updated to pass/construct a slug, (e) `config/routes.ts`'s `routes.course()` builder actually being called from all those sites instead of the local path-map object at App.jsx:4295.

**Components affected:** `InnerApp`, `CourseDetailPage`, and every component that currently triggers course navigation: `TrainingNavMenu`, `TrainingSubNav`, `FullCatalogPage`, plus likely `HomePage`/`CourseDetailPage`'s own "related courses" links (App.jsx:2211, 2224 use `window.scrollTo(0,0)` + presumably a `navigate("course", ...)` call alongside).

**Components NOT affected:** Nothing outside course-navigation flows — `giftCategory`/`giftProduct` routes in `config/routes.ts` are similarly aspirational and unused, but since gifting currently has no per-category/product page at all (just a modal, `CatEnquiryModal`), that's a separate, larger feature gap rather than a routing bug.

**Difficulty:** **Medium-to-high** — this is the single largest functional (not just cosmetic) change implied by the new foundation layer. It changes actual app behavior (URLs become bookmarkable/shareable/back-button-correct for courses, which they are not today), touches state management architecture (moving course identity from React state to URL params), and requires a data-modeling decision (where do slugs come from) that isn't fully answered by reading the current code alone.

**What could break:** Direct links to `/course` (if any exist in the wild — e.g. old marketing emails, bookmarks) will need a redirect strategy once the path changes to `/courses/:slug`. Browser back/forward behavior during this transition needs manual QA. Any place that currently relies on `course` being `null` on first load of `/course` (e.g., a guard/redirect if someone navigates to `/course` directly without going through the app) should be checked — a raw hit on `/course` today likely renders `CourseDetailPage` with `course=null`, which may or may not be handled gracefully (not confirmed — worth a manual check before this migration step).

**Recommendation:** Treat this as its own mini-project, separate from the mechanical rename/import-swap work in §4/§5/§7, and scope it after those land (see roadmap §8).

---

## 7. Dead code and minor pre-existing bugs found during the sweep

These are small, independent, low-risk findings — listed together because none of them warrant their own section.

1. **`src/App.jsx:2656`** — `const BASE = import.meta.env.BASE_URL;` is declared and never referenced again; the 9 lines immediately below it (`GIFT_CLIENTS`, 2658–2666) each re-read `import.meta.env.BASE_URL` directly instead of using `BASE`. Harmless (just redundant), but should be cleaned up as part of the §4 migration rather than left behind.
2. **`src/App.jsx:2124`** — `<IcChevD s={16} style={{ transform: "rotate(90deg)" }} />` passes a `style` prop, but `IcChevD`'s definition (App.jsx:507) only destructures `{ s = 14, className = "" }` and does not spread `...rest` — so **this `style` prop is silently dropped today**, and the intended 90°-rotated chevron is not actually rotating. This is a real, pre-existing visual bug, independent of the migration. Worth a quick visual check of that specific UI element (in `CourseDetailPage`, near the enquiry/back-navigation area) before deciding whether to fix it opportunistically during the icon migration (§ new icon components in `components/ui/icons` would need to explicitly support `style`/`className` pass-through to fix this correctly) or file it separately.
3. **`src/App.jsx:507, 565, 821, 3181`** — `IcChevD` is the *only* base icon wrapper in the old system that forwards `className`; every other `IcXxx` wrapper silently drops any prop besides `s`. Not a bug today (nothing else tries to pass extra props), but a trap for future edits to the old code, and something the new `components/ui/icons/` replacements should deliberately standardize (they already do — every new icon spreads `...p`).
4. **Likely-unused icon components**: `IcClock` (App.jsx:512), `IcCalendar` (525), `IcPlay` (526) were defined but had **no matching JSX call sites** found in a full-file usage sweep. Recommend a targeted `grep -n "<IcClock\|<IcCalendar\|<IcPlay"` before deleting them (during the eventual `App.jsx` cleanup) to confirm they're truly dead rather than missed by the sweep's pattern.
5. **Two independently-maintained "all our tech topics" datasets**: `TECH_CATALOG` (App.jsx:584–769, used by the nav mega-menu) and `CATALOG` (App.jsx:3884–3934, used by `/catalog`'s `FullCatalogPage`) are structurally similar but **not the same object** — different category groupings (e.g., `CATALOG` has one flat "Cloud Computing" category where `TECH_CATALOG` splits cloud services more finely). Anyone updating "the list of things we teach" today has to remember to update both, by hand, in two different shapes. This is a data-modeling debt independent of the TS/CSS migration — worth flagging to whoever owns content updates even before any refactor work starts.
6. **`@wordpress/scripts` (`^32.3.0`)** is a declared dependency in `package.json:14` but nothing in `src/` imports from it, and this is a plain Vite + React SPA with no WordPress block-editor code present. It's a large toolchain (pulls in Babel presets, ESLint configs, browserslist config, etc. — visible in `package-lock.json`) sitting unused. Given `config/env.ts`'s comment about `VITE_WP_API` (a WordPress **REST API** URL, i.e., headless CMS consumption, not the block-editor tooling this package provides), this dependency looks like it may have been added by mistake (confusing "talk to WordPress" with "build WordPress blocks"). Worth confirming with whoever added it before removing — if genuinely unused, removing it will shrink `node_modules` and `package-lock.json` meaningfully.
7. **No `fetch()` or `@tanstack/react-query` usage anywhere in `src/`**, despite `react-query` being a declared dependency and `src/lib/http.ts` being fully written and ready. All four forms in the app (`ProposalForm`, `BulkForm`, `CatEnquiryModal`, `CareersPage`'s application form) currently fake success via `setSent(true)` in a submit handler with no network call at all. This matches the README's "Step 5" framing (not a bug — just confirms nothing has silently drifted ahead of schedule).
8. **No SSR guards anywhere in `App.jsx`** for `window`/`document` access (11+ call sites cataloged in the sweep, §5 of the sub-agent report) — currently safe because this is a pure client-side SPA (`main.jsx` calls `createRoot` unconditionally), but exactly the pattern `src/lib/dom.ts` exists to wrap, presumably in case of a future Next.js/SSR migration (explicitly mentioned in multiple new-file comments, e.g. `config/env.ts:4`, `config/routes.ts:3`).
9. **No `console.log`, `debugger`, `TODO`/`FIXME` comments, or hardcoded secrets** found anywhere in `App.jsx` — the file is clean on that front.

---

## 8. Contact-info inconsistency: a likely typo, not a design decision

**Files involved:** `src/App.jsx` (6 occurrences: 531, 1324, 2114, 2715, 3037, and the topbar duplicate at 2114), `src/config/site.ts:14`.

**What happens:** `App.jsx` consistently uses the email `training@protecht-savvy.com` (note: "protec**ht**-savvy", with an extra "h"). The new `config/site.ts:14` defines the canonical contact email as `info@protech-savvy.com` (correctly spelled domain, different local-part). A comment elsewhere in `App.jsx` (~3721, in `SkillStreamPage`) references "protech-savvy.com/skillstream" — correctly spelled — suggesting the domain typo in the email addresses is a genuine bug that's been silently shipping, not an intentional second address.

**Why it happens:** Can't be determined from the code alone — either a long-standing copy-paste typo that's been propagating for months across every page that shows the training contact email, or `protecht-savvy.com` is a real (typo-squatted or intentionally registered) secondary domain that actually receives mail. **This needs a human answer, not a code fix**, before anyone touches it.

**Dependencies:** None technically — but this value needs to be correct in `config/site.ts` (the soon-to-be single source of truth) before `App.jsx` is migrated to consume it, or the typo will simply get "centralized" instead of fixed.

**Components affected:** `TopBar`, `CourseDetailPage`'s inline topbar, `ProposalForm`'s success message, `GiftNav`, `GiftFooter`, `CareersPage`'s success message — i.e., every page's contact strip.

**Difficulty:** Trivial once the correct email is confirmed (single value change in `site.ts`, then 6 call sites in `App.jsx` once migrated to import it).

**What could break:** If `protecht-savvy.com` (typo domain) is actually the live, monitored inbox and `protech-savvy.com` (in `site.ts`) is not yet receiving mail, "fixing" this could route real customer inquiries to a dead inbox. **Flag for the site owner to confirm before changing.**

Separately confirmed and already correctly documented: the `"+91 XXXXX XXXXX"` phone placeholder in `App.jsx` (lines 2714, 2781, 3036, and as a form placeholder at 3680) is intentionally mirrored in `site.ts`'s `salesMobile` field with a `TODO` comment already in place — no new finding here, just confirmation the new file accurately captured the old file's placeholder state.

---

## 9. No tests, no visual regression tooling, no CI

**Files involved:** N/A (absence of files) — checked `package.json` scripts (`dev`, `build`, `lint`, `preview` only — no `test` script), no `*.test.*`/`*.spec.*` files found, no `.github/workflows/` directory, no Playwright/Vitest/Jest config anywhere in the repo.

**Why it matters here specifically:** The README's own verification step for the *already-completed* foundation layer is manual: "`npm run dev` — site must look IDENTICAL to before." That's the only safety net for this entire migration, for a 4331-line file with dozens of components and hundreds of styling/prop call sites. Every commit in the roadmap below should end with a manual visual pass across all 8 routes (`/`, `/training`, `/catalog`, `/about`, `/gifting`, `/careers`, `/skillstream`, `/course`) plus `npx tsc --noEmit` (the one automated check available, since `allowJs: true` means `App.jsx` itself won't be type-checked until it's renamed `.tsx`, but it does validate the new TS files and catch import errors once they're wired in).

**Difficulty to fix (add basic testing):** Out of scope for this audit (the user asked for an audit + roadmap for the *existing* migration, not a new testing initiative) but worth flagging as a standing risk — recommend raising it as a separate, explicit decision with the user rather than silently adding a test framework as part of this refactor's roadmap.

---

## Summary table

| # | Issue | Files | Difficulty | Breakage risk if mishandled |
|---|---|---|---|---|
| 1 | Broken favicon reference | `index.html`, `public/` | Trivial | None (cosmetic only) |
| 2 | `vite.config.js` base-path mismatch vs. backup | `vite.config.js`, `tsconfig.json` | Trivial (once decided) | High — silent prod-only asset 404s |
| 3 | Foundation layer unwired (structural) | all of `src/config`, `src/lib`, `src/components/ui/icons`, `src/styles` vs. `App.jsx` | N/A (context for everything else) | N/A |
| 4 | `import.meta.env.BASE_URL` not using `asset()` | `App.jsx` (17 sites) | Low | Low if done mechanically |
| 5 | Duplicate `slugify`/`catSlug` | `App.jsx:2599,3939` | Trivial | Very low (identical logic) |
| 6 | `/course` stateful route vs. `routes.ts`'s `/courses/:slug` | `App.jsx` (InnerApp + ~6 nav call sites), `config/routes.ts` | Medium–high | Medium — behavior change, needs data-model decision |
| 7 | Dead code / minor pre-existing bugs (9 items) | `App.jsx` various | Trivial each | Very low, mostly cleanup |
| 8 | Email domain typo (`protecht-savvy.com`) | `App.jsx` (6 sites), `config/site.ts` | Trivial (code) / needs human confirmation (content) | Medium — could misroute real customer email if guessed wrong |
| 9 | No tests / no CI / no visual regression tooling | (repo-wide absence) | N/A | Amplifies risk of every other item above |

---

## Implementation Roadmap (small commits, in dependency order)

Each commit is scoped to be independently reviewable and independently revertable. Commits within a phase can be reordered relative to each other; phases should generally happen in order since later phases depend on earlier ones landing cleanly. **Every commit should be followed by `npm run dev` + manual check of the affected page(s), and `npx tsc --noEmit` where TS files are touched.**

### Phase A — Fix live/config bugs (no migration risk, do first)
1. **Commit: `fix: restore or remove missing favicon reference`** — resolve §1. Either restore `public/favicon.svg` from `git show 5bef523:public/favicon.svg` or remove the `<link>` tag in `index.html`.
2. **Commit: `chore: confirm and lock deploy base path`** — resolve §2. Requires a human decision (root vs. `/app/` subpath) before this commit is written. Reconcile `vite.config.js`'s `base` and `tsconfig.json`'s `ignoreDeprecations` between this working copy and the backup, so there's one answer. **Do not proceed to Phase B until this is settled**, since `asset()` migration work in Phase B depends on `BASE_URL` being correct.

### Phase B — Mechanical, low-risk swaps (foundation layer → App.jsx, no behavior change)
3. **Commit: `refactor: replace duplicate slugify/catSlug with lib/slug`** — resolve §5. Delete `App.jsx:2599` and `App.jsx:3939`, import `slugify` from `@/lib/slug`, update 3 call sites. Lowest-risk migration commit in the whole roadmap — good one to do first to validate the `@/*` path alias actually resolves correctly from a `.jsx` file.
4. **Commit: `refactor: route asset URLs through config/env.ts's asset()`** — resolve §4 (16 of 17 sites; treat the two nav-link sites at 788–789, 3216, 3265 as a judgment call — either `asset()` or defer to Phase D's routing work). Delete the dead `BASE` const at 2656 as part of this commit.
5. **Commit: `refactor: adopt site.ts for phone/office copy (excluding email)`** — migrate the *uncontested* parts of §8 (phone number, office address — both already verified consistent between `App.jsx` and `site.ts`) to import from `config/site.ts`. **Explicitly exclude the email address** until Phase C resolves the typo question, so this commit doesn't accidentally propagate or "fix" unverified content.
6. **Commit: `refactor: swap FontLoader for <link> tags in index.html`** — per README §5: paste font `<link>` tags into `index.html`'s `<head>`, delete the `FontLoader` function (App.jsx:5–14) and its `<FontLoader />` usage in `InnerApp`. Small, isolated, visually verifiable (fonts must still load identically).

### Phase C — Content decision (blocks part of Phase B/E)
7. **No commit — human decision required.** Confirm with the site owner: is `protecht-savvy.com` a real, monitored domain, or is `training@protecht-savvy.com` a long-standing typo that should become `info@protech-savvy.com` (or some other correct address) everywhere? Once answered:
8. **Commit: `fix: correct training contact email across the site`** (or `chore: document protecht-savvy.com as intentional`, whichever the answer is) — update `config/site.ts` if needed, then the 6 `App.jsx` call sites deferred from commit 5.

### Phase D — Icon system migration (mechanical but high call-site count)
9. **Commit: `refactor: migrate base Ic component and 5 most-used icons to components/ui/icons`** — start with `IcArrow` (20 uses), `IcTrend` (8), `IcCheck`, `IcTarget`, `IcPhone`, `IcLock`, `IcGlobe`, `IcChevD`, `IcAward` (5 each) per ICON_MAP.md's naming table, prop renamed `s`→`size`. Handle the 3 `className`-forwarding call sites on `IcChevD` explicitly (verify `ChevronDownIcon` supports pass-through — it does, since all new icons spread `...p`). Consider fixing the dropped-`style` bug (§7.2) as part of this commit since it's directly adjacent to `IcChevD`'s migration — call this out explicitly in the commit message as a behavior change, not a pure refactor.
10. **Commit(s): `refactor: migrate remaining icons, page by page`** — split by page/feature area (e.g., one commit for Home-page-only icons, one for Gifting-only icons, one for Careers-only icons, one for SkillStream-only icons) rather than one giant commit, so each is independently reviewable against one page's visual output. Delete confirmed-dead icons (`IcClock`, `IcCalendar`, `IcPlay` — verify first per §7.4) in the commit covering their would-be page.
11. **Commit: `chore: delete ICON_MAP.md`** once every call site is migrated (per ICON_MAP.md's own instruction to delete itself when done).

### Phase E — Styles consolidation
12. **Commit: `refactor: remove duplicate :root/reset/@keyframes from App.jsx's CSS string`** — now that `src/styles/index.css` is confirmed live (imported in `main.jsx`) and byte-identical, delete the redundant `:root` block, base reset rules, and shared `@keyframes` from the top of `App.jsx`'s `CSS` template string (and cross-check the other CSS-in-JS strings — `TRAIN_MEGA_CSS`, `GIFT_CSS`, `ABOUT_CSS`, `CR_CSS`, `SS_CSS`, `CAT_CSS`, `HOME_V2_CSS`, `TR_SUBNAV_CSS` — for any further duplicated `:root`/keyframe definitions, e.g. the `hvTicker`/`ticker-scroll` duplicate keyframes noted in `animations.css`'s own comment). This is the commit most likely to cause a subtle visual regression (a selector relying on cascade order between the deleted inline block and the new stylesheet) — test every page after this one specifically.
13. **Commit (optional, discuss with user first): `fix: restore keyboard focus ring via :focus-visible`** — `reset.css:33-36` already has this fix commented out, flagged by the previous author as "recommended, your call." This is a genuine accessibility gap (§ noted in `reset.css`'s own comment) but is an intentional visible-behavior change, so it should be its own reviewable commit, not bundled into the mechanical CSS consolidation above.

### Phase F — Routing (largest, most architecturally significant — do last)
14. **Commit: `refactor: give courses stable slugs in the data model`** — precondition for the rest of this phase; add/derive a `slug` field on course data (likely via `slugify(name)`, reusing Phase B's work).
15. **Commit: `refactor: convert /course to /courses/:slug`** — resolve §6. Update `<Route path>`, switch `CourseDetailPage` to read `useParams()` instead of a prop from `InnerApp` state, update every `navigate("course", ...)` call site to route through `config/routes.ts`'s `routes.course(slug)`, decide and implement a fallback/redirect for direct hits to the old bare `/course` path if that URL has ever been shared externally.
16. **Commit: `refactor: wire remaining page navigation through config/routes.ts`** — replace `InnerApp`'s local path-map object (App.jsx:4295) with calls into `routes.*()`/`routePatterns.*` for the other 7 static routes, so `config/routes.ts` becomes the actual single source of truth it's designed to be, not just a parallel unused file.

### Phase G — Structural de-duplication (largest scope, do after everything above is stable)
17. **Commit(s): `refactor: extract shared SiteHeader/SiteFooter/TopBar layout`** — per README's "Step 4" preview: replace the 3 independent footer implementations (`Footer`, `CourseDetailPage`'s inline footer, `GiftFooter`) and the 5 independent `TopBar` mount points with a shared layout shell. This is explicitly called out in the README as the *next* planned step after this one, so it's included here for completeness but should likely be its own separate planning/approval cycle given its size — recommend re-running an audit-style pass scoped just to this phase once Phases A–F are merged, rather than planning it in detail now against a version of `App.jsx` that will have changed substantially by then.

---

## What I'm explicitly NOT recommending doing yet

- **Phase G (chrome de-duplication)** and the **gifting category/product pages** (`giftCategory`/`giftProduct` routes in `config/routes.ts`, currently backed by nothing but a modal) are real, sizable pieces of work already anticipated by the new config files, but they're feature/architecture decisions, not audit findings — they belong in a separate planning conversation once Phases A–F are merged and the file is smaller/cleaner to reason about.
- **Adding a test suite** (§9) — flagging the absence, not proposing to add one, since that's a scope decision for the user to make explicitly.
- **Removing `@wordpress/scripts`** (§7.6) — flagged, not actioned, pending confirmation it's genuinely unused.
- **Reconciling `protechsavvy-backup/`** — outside this repo's scope; flagged in §2 only insofar as it revealed the `base` path discrepancy. What to do with the backup directory itself is a housekeeping decision for the user.

---

**Waiting for approval before making any of the above changes.**
