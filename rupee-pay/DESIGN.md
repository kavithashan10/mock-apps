# DESIGN.md: GPay prototype (desktop)

This is the visual spec for the Google Pay clone. It's taken from screenshots of the real Google Pay India app (dark theme), adapted to a laptop screen. When you add a screen, follow it.

## Layout
- Desktop shell: a fixed **left sidebar** (264px) and a **main column**. The main column has a sticky top bar (search plus avatar) and scrolling content.
- Content max width: 1120px, centred, 32px side padding.
- The phone app's bottom tabs (Home, Money, You) become the sidebar's top group. Extra pages go below a divider.
- Spread icon grids out for desktop: 4 columns in the phone app, up to 8 on wide screens.

## Colour tokens (also in `src/index.css` `@theme`)
| Token | Hex | Use |
|---|---|---|
| page | #131314 | App background |
| surface | #1e1f20 | Cards, sidebar, top bar |
| surface-2 | #282a2c | Hovered rows, inputs |
| line | #444746 | Outlines, chip borders |
| ink | #e3e3e3 | Primary text |
| ink-2 | #c4c7c5 | Secondary text |
| ink-3 | #8e918f | Hints, placeholders |
| tile | #0842a0 | Dark-blue icon circles and squares |
| tile-ink | #d3e3fd | Icons on tiles |
| accent | #a8c7fa | Links ("Manage", "Add", "Explore"), primary pill buttons |
| on-accent | #062e6f | Text on accent buttons |
| nav | #004a77 | Selected nav pill |
| gpay-blue | #1a73e8 | Payment success screen |

Reward chip: #3d2f12 background, #fdd663 text. Refer chip: #163a44 background, #78d9ec text.

## Type
- Font: Google Sans, falling back to Google Sans Flex and then Roboto.
- Page title: 32px/400. Section title: 24px/400. Row title: 16px/500. Body: 14px/400. Tile label: 14px/400, centred, up to 2 lines.
- No bold headings. GPay headings are regular weight and large.

## Shape
- Quick-action tiles: 64px rounded squares, 20px radius.
- Service tiles: 56px circles.
- Cards: 24px radius. Pills and search bar: fully rounded.
- No shadows on dark surfaces. Separate areas with surface colour instead.

## Icons
- Material Symbols Outlined, weight 400. Filled only on the active nav item.

## Motion
- Overlays fade and scale from 0.98 in 150ms.
- Payment success: blue full screen, white circle scales in, then the tick draws.

## Data
- Everything is fake and lives in `src/data/mock.js`. Never use real names, numbers or bank details.
