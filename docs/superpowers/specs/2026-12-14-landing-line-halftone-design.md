# Landing redesign: line halftone

Date: 2026-12-14 · Status: draft for review · Scope: homepage and the shared visual system

## Goal

Replace the generic hero ("Hi, I'm zeriax." over a dithered cloud sky) with a bold, simple identity built from one device: **line halftone**, where brightness becomes line thickness. Thick bars, hairlines and gaps are the pattern. The pattern is the brand, so there is no logo.

## Why this style

Taken from the 19 reference images in the vault note `Reference pictures 14.12` and the stripe/line-plot pins:

- Almost all 1-bit black and white, with at most one flat accent.
- Rhythm of thick, thin and gap (Legacy stripes, barcode posters, the 0.25–8 line-weight ruler).
- Tiny mono labels next to a clean grotesk (Archiveprjcts, spec sheets).
- It reads as both engineering and design, matching `PRODUCT.md` (student across product design and software engineering).

## Non-goals

- No logo, no standalone Z, no blue grid, no faux-technical numbering, no slogans (all rejected in `PRODUCT.md`).
- No Helsinki or location content on the landing.
- No new dependency. `three` and `gsap` stay as they are; the hero does not use them.
- The image library and Obsidian/Telegram work are a separate spec.

## Design

### 1. Hero: the bar field

- A full-bleed `<canvas>` of **vertical bars**. Each column's bar thickness comes from a luminance map: the word "zeriax" rasterised offscreen at display size, plus slow value noise, plus a soft pointer bump.
- Result: thick bars form the letters, hairlines and gaps fill the rest, like the Legacy piece. Bars are 1-bit (pure foreground on pure background), no greys.
- Motion: noise drifts slowly (about 8 s per loop); the pointer thickens bars within a radius, with easing. `prefers-reduced-motion` renders one still frame.
- Accessibility: the canvas is `aria-hidden`. The real `<h1>zeriax</h1>` stays in the DOM and is visually hidden only once the canvas has initialised (class `has-field`), so no-JS and crawlers still get text.
- Performance: cap device pixel ratio at 2, redraw only while visible (`IntersectionObserver`), debounce resize, one `requestAnimationFrame` loop.
- Under the field, DOM text: the existing sentence ("I'm a student and a part-time product designer at DollarDeploy…"), the two actions, and two small mono labels (role, year).
- Remove the dithered sky, `SkyOverscroll`, and `.home-sky*` CSS.

### 2. Thickness scale used across the UI

One scale, from the ruler reference: `--rule-1: 1px`, `--rule-2: 2px`, `--rule-4: 4px`, `--rule-8: 8px`. Every divider, underline, focus ring and card edge uses one step. Hairlines are 1px; emphasis is 4px or 8px. No other border widths.

### 3. Work rows and thumbnails

- Work list becomes spec-sheet rows: name, year, stack (mono, tabular numbers), link. A small bar thumbnail per project, generated from the project slug (deterministic seed), replaces decorative imagery where no real asset exists.
- The DollarDeploy case content (compare slider, pricing motion, copy) is kept exactly as written.
- Portfolio, blog, socials, theme toggle and command palette are unchanged.

### 4. Type

- Two families only: a neo-grotesk and a mono.
  - Shipped: Inter Tight (free, via `next/font`) and the existing Geist Mono.
  - Local only: Söhne trial. It is loaded through a gitignored `styles/trial-fonts.css` imported in development, never committed or deployed. Swap to a licensed Söhne later by changing one token.
- Scale: display `clamp(4rem, 14vw, 12rem)` weight 500, line-height 0.95, letter-spacing -0.04em. H2 `clamp(1.75rem, 3vw, 2.5rem)`, line-height 1.1. Body 16px / 1.5, capped at 65ch. Mono label 12px, uppercase, letter-spacing +0.06em, weight 400 or heavier.
- `text-wrap: balance` on headings, `pretty` on paragraphs. `font-variant-numeric: tabular-nums` on years and counts. Natural-case copy, styled with `text-transform`.
- Root `antialiased`.

### 5. Layout

- 12-column grid, margins 24px (mobile) and 48px (desktop). Logical properties throughout.
- Grouping by space: 8px inside a group, at least 16px between groups. Rows are separated by a `--rule-1` line only where space alone is not enough.
- Breakpoints chosen where the hero text and work rows stop fitting, not at device presets; rows use container queries.
- Controls get a fill or a border; the primary action is the only filled orange element per view.

### 6. Colour

- Semantic tokens in `styles/tokens.css`: `--bg`, `--fg`, `--fg-muted`, `--rule`, `--accent`. Primitives are not used in components.
- Dark: `--bg` near-black, `--fg` near-white. Light: inverted (black bars on white). Existing theme toggle keeps working.
- One accent, orange from the stripe posters, used as a fill for the single primary action with dark label text. Contrast of every text/background pair is measured at build time and reported, not assumed.

## Files likely touched

`app/page.tsx`, `app/layout.tsx` (font), `styles/tokens.css`, `styles/typography.css`, `styles/site.css`, `components/work/*` (rows and thumbnails), new `components/BarField.tsx` and `lib/bars.ts` (pure function: seed, size, luminance → bar thicknesses).

## Testing

- One runnable check for `lib/bars.ts`: output is deterministic for a seed, thicknesses stay within 0 and the column width, and the same input gives the same output.
- Manual, in the browser at 375, 768 and 1440 px, light and dark, and with reduced motion: hero renders, h1 text exists in the DOM, no console errors, the pointer effect is smooth, Lighthouse performance not worse than today.
- Contrast measured for the accent button and mono labels in both themes.

## Decisions made

- Direction: stripe field (not the line-plot instrument look). Line-plot touches appear only as small mono labels.
- The word forms the bars, rather than bars decorating a separate headline.
- Free font ships; Söhne trial stays local.

## Revisions after reading the code (these win over the text above)

- The spec's `--bg` is the existing `--surface`; `--fg`, `--fg-muted` and `--rule` keep their names.
- The existing cobalt `--accent` becomes ink so links and focus stay 1-bit. The orange is a new `--action` / `--action-fg` pair, used only for the primary button.
- The existing five-step `--text-*` scale is reused; the canvas word is sized in JS to 90% of the stage width. A `.t-label` mono style is added.
- Work rows show name, stack and a bar thumbnail. No year column: the project data has no years and none are invented.
- The homepage is the hero only. At the user's request on 2026-12-14 the whole work showcase (DollarDeploy case figures, menu-api console, the spec-sheet "More" rows) was removed from the homepage; the case content stays in `lib/work.ts` and on the /portfolio pages; the hero's primary action goes to /portfolio; SpecRow, BarThumb and the `.spec-*` CSS are kept, unused, for reuse. Section 3 of this spec ("Work rows and thumbnails") therefore describes parked work, not the live homepage.
- The h1 is visually hidden with `@media (scripting: enabled)` (not a `has-field` class).
- The optional trial font loads from `public/fonts/trial/trial.css` when `NEXT_PUBLIC_TRIAL_FONTS=1` (not `styles/trial-fonts.css`).
- `::selection` is 1-bit (ink on paper), so orange is used only for the primary action.
- The year label is `new Date().getFullYear()`.
- The corner nav has a solid page-colour band behind it, only on pages with the hero.
- Plan: `docs/superpowers/plans/2026-12-14-landing-line-halftone.md`.

## Open items

None blocking. Pinterest pin `586312445273934987` could not be viewed (login wall); if it matters, add a screenshot to the vault and this spec gets revised.
