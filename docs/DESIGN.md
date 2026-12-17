# Court & Course: the design system

**Idea.** Icon sells two worlds: the golf world and the racket world. The site is built on their geometry: fairway curves, tennis and pickleball court lines and baseline grids are the layout guides, the backgrounds of the sport tiles and the section dividers. The ball from the ICON logo (its O is a golf ball) is the device: a 3D ball in the hero that changes from golf to tennis as you lean into either world, the loader, the cursor and the badge on the sticky bar. "Game On", Icon's own tagline, is the voice.

## Tokens (src/styles/base.css)
| token | value | use |
|---|---|---|
| ink | #0E1A14 | base ground, fairway green-black |
| fairway / turf | #1F4A33 / #2E6B47 | golf world fills, rules |
| optic | #DFFF4F | signature accent; ink text on optic only (about 16:1) |
| bone / sand | #F4F1EA / #D9CFBF | light grounds; ink on bone about 16.7:1 |
| clay | #C8553D (#A5402B for small text) | sale and launch moments |

Type: Big Shoulders Display (condensed athletic display and scoreboard numbers), Instrument Serif italic (one editorial accent per heading), Inter Tight (body and product details). All self-hosted.

## Layers
- Back: bands with grain, one key light per band that follows the pointer, court-line grids that fade toward the middle.
- Mid: frosted header, mega menus, bag drawer and the sticky bar.
- Front: the 3D ball, tilting cards with a glint, product photos on a white shelf.

## Motion (all off under reduced motion; everything reads without script)
Splash (once per session, any input skips it), split-word headline rises, staggered reveals, subtle parallax, tilt and glint on cards and sport tiles, magnetic buttons, a ball-mark cursor on fine pointers, a typeset brand marquee, a slow conic light on the launch band, a light sweep across the footer wordmark, fairway and service-line dividers that draw themselves, cross-page view transitions, and a ball tossed into the bag on add.

## Mobile
Centred hero and section heads, full-width stacked buttons, swipe rails, filters in a bottom sheet, the menu button on the right, and the sticky bar in thumb reach.
