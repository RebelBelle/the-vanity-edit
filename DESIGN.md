# Design System: The Vanity Edit

A clean beauty-shop look: pure white page, espresso type, light geometric sans, a custom script wordmark, flat product tiles, a blush Holy Grail tag and warm champagne accents from the logo. Inspiration: miamiamine.com, thebeautylookbook.com, beautysense.ca and boutiquekitsch.com (closest match).

No CSS framework: `styles.css` carries a small reset, and all tokens live in its `:root`, layered as **primitives -> roles -> features**. Components use roles and features only.

## Color

**Color space**: OKLCH. The page stays strictly neutral (white and grays) so foundation shades read true.

### Primitives
| Token | Value | Approx hex |
|---|---|---|
| `--p-white` | `oklch(100% 0 0)` | `#FFFFFF` |
| `--p-mist` | `oklch(97.2% 0 0)` | `#F5F5F5` |
| `--p-fog` | `oklch(93.5% 0 0)` | `#EBEBEB` |
| `--p-hairline` | `oklch(90% 0 0)` | `#E2E2E2` |
| `--p-steel` | `oklch(62% 0 0)` | `#8A8A8A` |
| `--p-graphite` | `oklch(50% 0 0)` | `#6B6B6B` |
| `--p-espresso` | `oklch(26.6% 0.011 48)` | `#2A2421` (from the logo) |
| `--p-blush` | `oklch(88% 0.05 35)` | pale blush |
| `--p-champagne` | `oklch(65.5% 0.058 70)` | `#A88B6A` (from the logo) |
| `--p-champagne-deep` | `oklch(51.8% 0.054 69)` | `#7D6346` |

### Roles
- `--role-bg` white page; `--role-tile` mist, behind swatches and notes; `--role-panel` fog
- `--role-line` hairline, decorative dividers only; `--role-control-line` steel, input borders (3:1 on white)
- `--role-text` espresso; `--role-text-muted` graphite
- `--role-primary` espresso (buttons and active tabs); `--role-on-primary` white
- `--role-accent` / `--role-focus` champagne: focus rings, the open search field's underline, the Search hover underline (non-text only, 3.2:1)
- `--role-accent-text` champagne-deep: button hover fill under white text (5.6:1) and the search caret
- `--role-scrim` black at 50%, modal backdrop

### Status (features)
Status uses both a label and a mark, never color alone.
- **Holy Grail** (`holy-grail`): blush tag, espresso text, champagne-deep ✦ mark
- **Good** (`good`): champagne-deep outlined tag with a ✓ mark
- **Pass** (`bad`): hairline outline, graphite text, short dash mark
- **To swatch** (`untested`): dashed outline, graphite text, ○ mark

## Typography
- **Logo**: custom SVG wordmark, `src/images/the-vanity-edit-logo.svg`: "Vanity" in an espresso (#2A2421) flourish script between "THE" and "EDIT" in small spaced caps in warm tan (#A88B6A). Shown as an `<img>` inside the `h1` (alt "The Vanity Edit"), centred, `--logo-width` `clamp(15rem, 24vw, 18rem)`. Its two colours are also the page tokens `--p-espresso` and `--p-champagne`
- **Headings and UI**: Outfit (`--font-display`, `--font-ui`), loaded from Google Fonts in `index.html`
- **Product name**: Outfit 300, 18px in list rows, 16px in grid tiles, modal 40px (32px phone)
- **Body**: Outfit 300, 13–15px
- **Labels** (brand, count, filters, buttons, badges, info labels): 11–12px, weight 400, uppercase, `--tracking-caps` 0.16em
- Minimum functional text size: 11px

## Shape & depth
- `--radius-tile` 2px (tiles, inputs, buttons, badges); `--radius-sheet` 4px (modal, filter sheet); `--radius-pill` view toggle and tab bar only
- Flat: no card boxes or shadows. Only floating layers get shadow: `--shadow-float` (floating tab bar and filter sheet below 900px), `--shadow-modal`

## Layout
- Page max width 1200px; 32px gutter desktop, 16px phone
- **Wide screens (900px and up)**: two columns. A sticky filter sidebar on the left (13.5rem, visible labels, Reset) and the results on the right. Filters distinguish Product type (foundation/concealer), Form (liquid/powder/stick), and Finish (matte/dewy/satin/natural). The result count and the List/Grid toggle sit in a toolbar above the results
- **List view** (default; the last choice is remembered): compact rows split by hairlines. 72px swatch tile, text in the middle, status tag on the right. On phones the tile is 64px and the tag sits under the text
- **Grid view**: small tiles, `auto-fill` at least 10rem wide, so 5 or 6 per row on desktop and 2 on phones. Product type, form, finish and notes are hidden in grid view and shown in the modal
- **Below 900px**: no sidebar. A floating bottom tab bar (Filters, List, Grid, 44px targets) over a white fade so list text doesn't show around it; filters open as a sheet above it
- **Header**: no rule, 16px below. Logo centred; Search at the top right. "SEARCH" (icon + 12px tracked caps, champagne underline draws on hover) opens into a 20rem underline field with the cursor already in it, a placeholder ("Type a brand, product or shade") and a Close (×) button. The focused field gets a 2px champagne underline. Escape or × clears and closes; leaving it empty closes it; a typed search stays open. Below 900px the button is icon-only and the field opens across the whole header, hiding the logo

## Swatch
A glossy round pan sitting directly on a gray product tile, with no rim. The inline `background-color` is the shade; radial gradients paint the gray tile and a soft contact shadow around a centred circle, and `::after` adds a small specular highlight and edge depth. The centre of the pan is the true shade.

## Interaction
- Cards are `role="button"` with `tabindex="0"`; Enter/Space opens the modal. Hover deepens the swatch tile from mist to fog (pointer devices only); no underline, it competed with the search field
- Focus: 2px champagne ring, 2px offset, on every control
- Tooltips: icon-only buttons (Filters, List view, Grid view, Close) carry `data-tooltip`. Espresso chip, white 11px tracked caps, 2px radius, above the button (left of Close). Shown on hover after 0.35s on pointer devices and at once on keyboard focus; Escape hides it. Visual only: the accessible name stays in `aria-label`
- Modal: native `<dialog>`, fade-in backdrop, slide-up sheet (0.3s), disabled under `prefers-reduced-motion`; main content is `inert` while open

## Accessibility
- WCAG AA checked: espresso/white 15.3:1, graphite/white 6.0:1, graphite/mist 5.5:1, white/espresso 15.3:1, white/champagne-deep 5.6:1, espresso/blush 11.2:1, champagne focus ring/white 3.2:1, steel input borders/white 3.6:1
- All controls ≥44px; icon buttons have screen-reader labels; filter selects have labels
