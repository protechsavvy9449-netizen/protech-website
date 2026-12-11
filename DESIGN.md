# ProTechSavvy design system

Everything on the site is derived from the logo: two colours and one typeface family. Tokens live in [src/styles/tokens.css](src/styles/tokens.css); browser-level defaults (focus, selection, scrollbars, reduced motion) in [src/styles/reset.css](src/styles/reset.css).

## The logo

| Asset | Use |
| --- | --- |
| `public/logo.svg` | Stacked wordmark on light surfaces |
| `public/logo-white.svg` | Stacked wordmark on dark surfaces |
| `public/favicon.svg` | Square arrow mark, for anything under ~24px tall |

The wordmark is stacked ("ProTech" over "savvy", inside a bracket), so the letters are only about a third of its height. Never set it below 34px tall. Give it clear space of at least the height of the arrow on every side. Don't recolour it, outline it, or put it on violet.

## Colour

Two brand colours, sampled from the logo artwork:

| Token | Hex | From the logo |
| --- | --- | --- |
| `--brand-midnight` | `#040A22` | Wordmark and bracket |
| `--brand-violet` | `#6712EB` | Arrow |

### Scales

**Midnight** carries ink and every dark surface.

| Token | Hex | Role |
| --- | --- | --- |
| `--midnight-950` | `#040A22` | Body text, headings on light |
| `--midnight-900` | `#0A1033` | Dark bands, footer, primary dark buttons |
| `--midnight-800` | `#151C4C` | Raised surface on a dark band |
| `--midnight-700` | `#262C6E` | Far end of dark gradients |

**Violet** is the only accent. Use it for one thing per view: the primary action, the accent phrase in a heading, or a selected state.

| Token | Hex | Role |
| --- | --- | --- |
| `--violet-50` / `100` | `#F5F0FE` / `#EBE0FD` | Tinted panels and callouts |
| `--violet-200` / `300` | `#D4BFFB` / `#B897F8` | **Accent on dark surfaces**: text, icons, focus ring |
| `--violet-400` | `#8E5AF2` | Gradient partner for 500, hover glow |
| `--violet-500` | `#6712EB` | **Accent on light surfaces**: buttons, links, heading accents |
| `--violet-600` / `700` | `#560DC6` / `#440A9C` | Pressed states, small accent text |

**Neutrals** are tinted toward midnight so grey never reads as a third colour: `--paper` `#F8F7FC` (page), `--paper-2` `#EFEDF7` (alternate band), `--line` `#E3E1EE` (hairlines, input borders), `--text-muted` `#555B74`, `--text-placeholder` `#6E7390`.

**Status:** `--success` `#15803D`, `--danger` `#C62828`.

### Contrast rules

- Violet 500 is 7.3:1 on white but only ~2.5:1 on midnight. **On dark surfaces, accent text uses violet 300 or 200, never 500.**
- Secondary white text on dark surfaces is at least `rgba(255,255,255,.62)` (about 6.5:1 on midnight-900). Lower alphas are for borders and fills only.
- Text on a violet 500 fill is white.

### Translucent colour

Use the channel tokens instead of hard-coded `rgba()`:

```css
background: rgba(var(--violet-rgb), .08);       /* violet tint */
border-color: rgba(var(--violet-soft-rgb), .4); /* light violet on dark */
box-shadow: 0 8px 28px rgba(var(--midnight-rgb), .12);
```

### Legacy names

About 500 existing call sites use the original appearance-named tokens. They are aliases now and describe a **role**, not a hue:

| Legacy | Now points at | Role |
| --- | --- | --- |
| `--navy`, `--navy2` | midnight 900, 800 | Dark surfaces |
| `--ink` | midnight 950 | Text |
| `--blue`, `--blue2` | violet 500, 400 | Accent on light |
| `--gold` | violet 500 | Small labels and icons on light |
| `--gold2` | violet 300 | Accent on dark |
| `--gold3` | violet 600 | Darker accent text on light |
| `--ivory`, `--cream` | paper, paper-2 | Page and alternate band |
| `--muted`, `--bdrH`, `--bdr` | text-muted, line, violet 14% | Secondary text and borders |

New code should use the primitives (`--violet-500`, `--midnight-900`) directly.

## Type

| Role | Family | Weight |
| --- | --- | --- |
| Display (h1 to h3, stats, card titles) | Poppins | 600 (`--display-weight`) |
| Heading accent phrase (`<em>` inside a heading) | Poppins | 300 (`--display-accent-weight`), violet |
| Body, UI, labels | Instrument Sans | 400 to 600 |

The heading pattern repeats the logo: a heavy line like **ProTech**, then a light violet phrase like *savvy*:

```html
<h2 class="sec-title">Two verticals. <em>One partner.</em></h2>
```

Heading accents are never italic and never gradient. Display headings use `--display-tracking` (-0.02em), and `text-wrap: balance` keeps single words from stranding. Pull quotes stay upright and are marked by their quote marks, since Poppins italic isn't loaded.

## Surfaces and shape

- Radius: `--r` 4px for controls and focus rings, `--rl` 14px for cards and panels.
- Callouts are a full tint (`--violet-50` with a 1px violet border at 18%), **never a bar down one side**.
- Shadows carry an offset and a soft blur, tinted midnight, not black.

## Interaction

- **Focus:** every link, button and select shows a 2px violet 500 ring at 2px offset on keyboard focus only (`:focus-visible`). On dark bands the ring switches to violet 200. Inputs use their own border plus glow treatment.
- **Forms** are real `<form>` elements with `type="submit"` buttons, so the browser's constraint validation flags and focuses the first missing or malformed field and Enter submits. Every field has a label: visible and linked with `htmlFor`/`id` (via `useId`), or `aria-label` where the design is placeholder-only.
- **Links** carry real `href`s, so new tab, hover preview and crawlers all work. In-app navigation goes through `spaClick()`, which leaves modified clicks to the browser.
- **Motion:** the animated hero backgrounds are the authored moment. Everything else is short fades. `prefers-reduced-motion` collapses animation and transition durations globally.
- **Browser surfaces:** selection, caret, checkbox and radio accent, placeholders and scrollbars are themed from the palette. Stats and tables use tabular numerals.

## Animated heroes

`HeroBackground` (Home, Training, Gifting) reads its colours at runtime from the `--hero-*` tokens through `useCssColors`, because the shader library can't resolve `var()`. The heroes use a deeper base than the UI scale and a luminous violet light in place of the old gold. Change them in `tokens.css` only.
