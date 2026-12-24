---
# design.md (https://github.com/google-labs-code/design.md) — portable design
# context for humans + AI tools. RUNTIME SOURCE OF TRUTH is /styles/*.css;
# this frontmatter mirrors the SEMANTIC tier by hand — update both together.
version: alpha
name: Ozarkedge Wildflowers
colors:
  primary: hsl(0, 100%, 25%) # --oe-primary → --oe-red-700 (brand red)
  secondary: hsl(192, 33%, 38%) # --oe-secondary → --oe-blue-green-dark-700 (teal; AA on white)
  surface: hsl(0, 0%, 100%) # --oe-surface
  on-surface: hsl(240, 3%, 15%) # --oe-on-surface → --oe-text-body
  error: hsl(0, 100%, 38%) # --oe-error → --oe-red-500 (6.38:1 on white)
  outline: hsl(0, 0%, 88%) # --oe-outline → --oe-grey-200 (hairline only)
  surface-muted: hsl(0, 0%, 96%) # --oe-surface-muted → --oe-grey-100
  link: hsl(217, 91%, 60%) # --oe-link (large text only, 3.64:1)
typography:
  headline-display:
    fontFamily: Playfair Display
    fontWeight: 700
  body-md:
    fontFamily: Raleway
    fontSize: 1.125rem
    fontWeight: 400
  label-md:
    fontFamily: Raleway
    fontSize: 0.875rem
    fontWeight: 500
spacing:
  # numeric 4px-base scale — number = px ÷ 4 at the 16px root (--sp-{n})
  1: 0.25rem # 4px
  2: 0.5rem # 8px
  3: 0.75rem # 12px
  4: 1rem # 16px
  5: 1.25rem # 20px
  6: 1.5rem # 24px
  8: 2rem # 32px
  10: 2.5rem # 40px
  12: 3rem # 48px
  16: 4rem # 64px
  24: 6rem # 96px
  32: 8rem # 128px
  48: 12rem # 192px
  64: 16rem # 256px
  96: 24rem # 384px
rounded:
  sm: 0.125rem
  md: 0.375rem
  lg: 0.5rem
  pill: 9999px
---

# Ozarkedge Wildflowers — Design System

## Overview / Brand & Voice

A non-commercial photography-led field guide to native wildflowers of the Arkansas Ozarks.
**Photography is the primary torch-bearer of the brand** — design anchors the
visitor and should resist competing with the imagery. When designing around text, stay
close to existing site copy. Paraphrasing, correcting grammar, and recontextualizing existing
copy is fine but avoid inventing new text whole cloth unless there's no alternative.

The token system is deliberately minimal and lives in `/styles/` as CSS
custom properties (no Tailwind, no CSS-in-JS, no token build pipeline).
This file is the portable reference both developers and AI tools read;
`styles/*.css` is the runtime source of truth.

## Colors

Three tiers, loaded in this order by `styles/global.css`:

1. **Primitive** — raw 9-step hue ramps in `styles/colors.css`:
   `--oe-{hue}-{100..900}` for grey, yellow, orange, green, green-yellow,
   blue-green-light, blue-green-dark, blue-dark, red (9 hue ramps).
   Components should rarely touch these directly.
2. **Semantic** — the working set (mirrored in the frontmatter above):
   `--oe-primary`, `--oe-secondary`, `--oe-surface`, `--oe-on-surface`,
   `--oe-error`, `--oe-outline`, `--oe-surface-muted`, `--oe-link`.
   Each references a primitive; contrast rationale is commented inline
   in `colors.css`. **New component colors reference this tier.**
3. **Component** — component-scoped vars (`--nav-*`, `--btn-*`,
   `--teaser-*`) that reference semantic or season aliases.

**Flower-color swatches** (`--oe-flower-{color}` in `colors.css`) fill the dots
on the plant index color filter. They name a flower's color, so they don't follow
the ramps or the season, and a swatch is always paired with its color name.

Fixed palettes that are **never** restyled: the 7 NatureServe conservation
status colors (`--oe-presumed-extirpated` … `--oe-secure`) — domain
semantics, set inline as `--ns-bg`/`--ns-color` custom-property bridges by
the NatureServe components.

### Seasons

One switching mechanism: a season class (`spring | summer | fall | winter`)
on a wrapper element remaps the `--season-*` aliases for its subtree — all
defined in **`styles/seasons.css`** (the only file allowed per-season token
styling). `<body>` carries the current-date season (`app/layout.js`); season
pages apply their Sanity `seasonName`; teaser/feature sections apply their
Sanity `featureTheme`. Nested wrappers win via cascade, and every season
block sets the full alias set so nesting can't leak values. The raw
per-season palette (`--spring-*`, gradients, teaser tints) lives in
`colors.css`.

## Typography

- **Playfair Display** (`--font-playfair-display`) — display headings and
  season titles. Weights 400/700/900 + italics.
- **Raleway** (`--font-raleway`) — body, UI, captions, eyebrows.
- Type scale: `--fs-xxs` (0.75rem) → `--fs-10xl` (10rem); weights
  `--fw-100..900` (`styles/variables.css`). Utility classes in
  `styles/utility/typography.css`.

## Layout & Spacing

- **Spacing scale**: numeric 4px-base — `--sp-1` (4px) → `--sp-96` (384px),
  where the number is the px value ÷ 4 at the 16px root
  (`styles/variables.css`). rem units so spacing tracks the user's font-size
  preference. New steps insert by number without renaming neighbors.
  `margin` / `padding` / `gap` use the scale; negative rhythm margins use
  `calc(-1 * var(--sp-*))`. Utility class names (`.m-xxs`, `.p-in-md`, …)
  are a separate naming layer and keep their t-shirt sizes.
- **Positional offsets** (`top`/`left`/`bottom`/`right` of decorative
  elements) are component geometry, not spacing rhythm — raw values allowed.
- **Breakpoints** (documentation-only set; custom properties can't appear in
  `@media`/`@container` preludes): 500 · 600 · 750 · 800 · 900 · 1200 ·
  1400 · 1600 px. New queries pick from this set.
- **Container queries are first-class** — components respond to their
  container, not the viewport, except where genuinely viewport-bound (the
  fixed nav overlay). Engineering guidance — including when **not** to
  containerize — lives in [docs/CSS_GUIDELINES.md](docs/CSS_GUIDELINES.md).

## Elevation & Depth

`--shadow-sm | md | lg | xl` (`styles/variables.css`). Cards use `md`,
lifted imagery `lg`. No ad-hoc box-shadows.

## Shapes

`--br-sm | md | lg | pill` (`styles/variables.css`). `pill` (9999px) for
fully-rounded controls; lifted imagery uses `lg`, flat imagery (no shadow)
uses `md`.

## Components

Component styling lives in **`styles/components/*.css`** (one file per
component, imported by `global.css`) with markup in `/components/*.js`.
**Read those files rather than re-deriving components from this document** —
notable ones: `nav.css`, `button.css` (incl. `.link-cta`), `teaser.css`,
`footer.css`, `natureserve.css`, `image.css` (see the `image-components`
skill for the ResponsiveImage/InteractiveImage tiers).

**Main menu** (`styles/components/nav.css`, `components/Nav*.js`) — a dark
`--nav-bg-panel` overlay. Group labels use the **eyebrow**: Raleway 600
`--fs-xs`, sentence case, `--nav-text-muted`, led by an 8px `--oe-red-200` dot
(`.nav-eyebrow`). Plant tiles (`.nav-card-link`) are one link each: a cropped
image (1:1 for the Recently added row, 16:7 for the featured plant), the name
in Playfair, and a muted Raleway meta line; hover scales the image 1.04 and
turns the name `--oe-red-200`, both off under `prefers-reduced-motion`. Search
results sit on `--nav-bg-results` (one step lighter than the panel) in Raleway,
not Playfair, so the swap from the link groups is obvious. On the
`--nav-divider` hover/focus fill, muted text drops to 4.23:1, so it brightens
to `--oe-grey-200` (5.74:1) there. Menu tokens in
`colors.css`: `--nav-bg-results`, `--nav-divider`, `--nav-text-muted`. The
current season is marked with bold only: `--season-accent` is a dark value
meant for light surfaces and fails contrast on the dark panel.

**Plant index** (`styles/pages/plant-list.css`,
`components/PlantListGrid.js`, `PlantFilter*.js`) — a photo banner with a
left-to-right dark gradient behind a white two-line title, so any editor-chosen
photo keeps the title readable. The filter panel is a white `lg`-shadow card
overlapping the banner foot (72px, 40px under 600px). Once it reaches the top, a
`--oe-green-700` bar holds the menu icon, title and count, and the panel pins
under it in a compact, full-width form; screens under 500px tall don't pin it.
Under 600px, month, color and habitat move into a bottom-sheet `<dialog>`.

- **Filter chip** (`.filter-chip`): a pill toggle at least 44px tall with
  `aria-pressed`; text is `--oe-on-surface`, and pressed is a `--oe-secondary`
  fill with white text. Set the color on any text button: iOS Safari otherwise
  draws it blue, which is about 4:1 on white.
- **Filter tag** (`.filter-tag`): a `--oe-secondary` outline pill that removes
  one active filter, listed beside the result count.
- Group labels are Raleway 600, sentence case, in body color, above their chips.

**Plant calendar** (`styles/pages/plant-calendar.css`,
`components/PlantCalendar.js`, `PlantViewSwitch.js`) — the plant index's second
view: one row per plant, one column per month. A table from 600px, a list with a
12-month strip below that. Between 600px and 899px it takes some of the page
margin.

- **View switch** (`.plant-view-switch`): a pill holding two `aria-pressed`
  buttons, each with an icon and a label. Pressed is `--oe-secondary` on the
  page and white in the pinned bar. Under 400px the bar's copy drops its icons.
- **Month heading** (`.plant-month-toggle`): a toggle on `--oe-green-200` that
  shares its state with the month chips, pressed in `--oe-secondary`. The compact
  pinned panel hides the chips while the headings are on screen as a table. The
  current month has a 3px `--oe-orange-600` underline.
- **Counts row** (`.plant-cal-counts`): "Plants in bloom" is the table's first
  row, on `--oe-green-100`. It scrolls away; only the headings stick.
- **Bloom bar** (`.plant-cal-bar`): `--oe-green-700`, joined across consecutive
  months, rounded only at the ends of a run. With months chosen, the other bars
  are `--oe-green-300` and the chosen columns `--oe-blue-green-dark-100`.
- **New-tab link** (`.plant-cal-link`): the name plus a jump-out icon, with
  "opens in a new tab" for screen readers. Hover is `--oe-secondary` with an
  underline; press is `--oe-red-700`.
- Headings stick at `--pinned-offset`. Don't add `overflow` to an ancestor, or
  they stop sticking.
- **Target size exception:** a month heading can be narrower than 44px (24px at
  320px wide), because twelve must fit across.

**Plant card** (`styles/components/imagecard.css`, `components/PlantImageCard.js`)
— `--oe-green-200`, photo column on the left (a plain `--oe-green-400` block
when there is no photo). A lead name, an "also" line for other names, the same
for botanical names, then exact bloom months (bold uppercase) and habitats on
their own lines. "Grassland/Prairie" reads "Prairie" on the card only. Names
wrap and are never cut short.

**Text-link CTA** — `.link-cta` (+ `.link-cta-arrow`) in `button.css`: an
underlined Raleway 600 link with a trailing arrow, no button chrome. Colors
come from `--link-cta-color` / `--link-cta-hover` (default orange-700/800)
so dark panels can remap them. Use a real `<a>`/`<Link>` for navigation, not
a `<button>` that pushes the router.

**Home below the fold** (`styles/pages/home.css`, `.btf`) — the Blooming
slider and the Welcome section share one treatment: Raleway 300 sentence-case
h2 with an offset circle behind it (`--btf-circle-color`), a left content
edge aligned to a 1180px well (`--btf-edge`, fed to the teaser as
`--teaser-edge`), 42ch body copy, `.link-cta` CTAs and flat `md` imagery. The
Blooming panel is `--oe-green-900` in every season; Welcome stays on
`--btf-bg-color` with its heading in `--season-btf-heading-color` (the season
heading color, except a darker grey in spring so it keeps 3:1 over the circle). New sections added below the hero should join this
treatment rather than introduce their own.

## Do's and Don'ts

- **Do** call it out when code or requests violate these guidelines.
- **Do** consume the semantic tier (`--oe-primary` etc.) and season aliases
  (`--season-*`); **don't** hardcode color literals or reference
  `--{season}-*` palette values outside `styles/seasons.css`.
- **Do** use `--sp-*` for margin/padding/gap; **don't** introduce off-scale
  spacing without a comment justifying the exception.
- **Don't** use Tailwind classes (fully removed), CSS-in-JS, or inline
  `style={{...}}` — data-driven values bridge through inline **custom
  properties** consumed by static CSS.
- **Don't** use Next.js `<Image>` directly — `ResponsiveImage` /
  `InteractiveImage` only.
- **Do** keep this file and `/styles/*.css` in sync when tokens change —
  CSS is the runtime truth, this file is the portable mirror.
