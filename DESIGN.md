# Design System: Foundation Tracker ("Vanity Edit")

A clean beauty-shop look: pure white page, near-black type, light geometric sans, a hand-signed script logo, flat product tiles and one soft blush/coral accent. Inspiration: miamiamine.com, thebeautylookbook.com, beautysense.ca and boutiquekitsch.com (closest match).

All tokens live in `styles.css` `:root`, layered as **primitives -> roles -> features**. Components use roles and features only.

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
| `--p-ink` | `oklch(23.5% 0 0)` | `#222222` |
| `--p-peach` | `oklch(78% 0.1 35)` | soft coral |
| `--p-blush` | `oklch(88% 0.05 35)` | pale blush |
| `--p-coral-deep` | `oklch(55% 0.14 33)` | text-safe coral |

### Roles
- `--role-bg` white page; `--role-tile` mist, behind swatches and notes; `--role-panel` fog
- `--role-line` hairline, decorative dividers only; `--role-control-line` steel, input borders (3:1 on white)
- `--role-text` ink; `--role-text-muted` graphite
- `--role-primary` ink (buttons and active tabs are black); `--role-on-primary` white
- `--role-accent` peach; `--role-accent-text` / `--role-focus` coral-deep (button hover, focus rings)
- `--role-scrim` black at 50%, modal backdrop

### Status (features)
Status uses both a label and a mark, never color alone.
- **Holy Grail** (`good`): blush tag, ink text, coral ✦ mark
- **Pass** (`bad`): hairline outline, graphite text, short dash mark
- **To swatch** (`untested`): dashed outline, graphite text, ○ mark

## Typography
- **Logo**: Mrs Saint Delafield (`--font-logo`), `clamp(2.75rem, 9vw, 6rem)`, centred, used only for the site logo `h1`
- **Headings and UI**: Outfit (`--font-display`, `--font-ui`), loaded from Google Fonts in `index.html`
- **Product name**: Outfit 300, 22px (18px in the phone grid), modal 40px (32px phone)
- **Body**: Outfit 300, 13–15px
- **Labels** (brand, count, filters, buttons, badges, info labels): 11–12px, weight 400, uppercase, `--tracking-caps` 0.16em
- Minimum functional text size: 11px

## Shape & depth
- `--radius-tile` 2px (tiles, inputs, buttons, badges); `--radius-sheet` 4px (modal, filter sheet); `--radius-pill` tab bar only
- Flat: no card boxes or shadows. Only floating layers get shadow: `--shadow-float` (tab bar, filter sheet), `--shadow-modal`

## Layout
- Page max width 1200px; 32px gutter desktop, 16px phone
- **Grid view** (default): shop-style product grid, 4 columns ≥1024px, 3 at 768–1023px, 2 on phones. Tile on top, text below. Phone grid hides type/finish/notes (shown in the modal)
- **List view**: rows split by hairlines, 104px tile left (88px phone)
- **Floating tab bar**: fixed, centred at the bottom on all widths (Filters, List, Grid), 44px targets
- **Filters**: inline row on desktop; on phones a sheet above the tab bar

## Swatch
A glossy round pan on a gray product tile. The inline `background-color` is the shade; two radial gradients paint the white rim and gray tile around a centred circle, and `::after` adds a small specular highlight and edge depth. The centre of the pan is the true shade.

## Interaction
- Cards are `role="button"` with `tabindex="0"`; Enter/Space opens the modal. Hover underlines the product name
- Focus: 2px coral-deep ring, 2px offset, on every control
- Modal: native `<dialog>`, fade-in backdrop, slide-up sheet (0.3s), disabled under `prefers-reduced-motion`; main content is `inert` while open

## Accessibility
- WCAG AA checked: ink/white 16.7:1, graphite/white 6.0:1, graphite/mist 5.5:1, white/ink 16.7:1, white/coral-deep 5.2:1, ink/blush 11.4:1, focus ring/white 5.2:1, steel input borders/white 3.6:1
- All controls ≥44px; icon buttons have screen-reader labels; filter selects have labels
