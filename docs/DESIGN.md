# Clubhouse, with game: the design system (v3)

**Idea.** The calm, premium clubhouse layout (white grounds, product on clean shelves, one clear action per section) carries Icon's own energy: tall condensed athletic headlines, fairway green-black bands, optic yellow used sparingly, and "Game On", Icon's tagline, as the voice. The site opens on an Icon storefront at golden hour, alive: the trees sway, their shadows move across the facade and the pavement, and birds cross the sky. The ball from the ICON logo (its O is a golf ball) is the device: the splash, the O of the footer wordmark, and one 3D golf ball to spin at the close. It stays a golf ball.

## Tokens (src/styles/base.css, src/styles/v3.css)
| token | value | use |
|---|---|---|
| paper / paper-2 | #FFFFFF / #F4F3F0 | light grounds, product shelves |
| ink / ink-2 / ink-3 | #111 / #3D3D3D / #6B6B6B | text |
| night | #0E1A14 | dark bands, promo bar, footer: fairway green-black |
| fairway | #1F4A33 | the italic serif accent, kicker dots on light grounds |
| optic | #DFFF4F | signature accent on dark grounds and the racket room; never text on white |
| sale | #B3261E | sale prices only |

Type: Big Shoulders Display (headlines, prices, scoreboard numbers), Instrument Serif italic (one editorial word per heading), Inter Tight (body and product details). All self-hosted. Buttons are pills: ink on light grounds, optic on dark.

## The storefront hero (src/scripts/hero.js, tools/hero_mask.py)
- The operator's photograph, full bleed, never cropped closer than its own distance view: on phones the whole picture shows and the words sit below it.
- One WebGL pass at about 30 fps, only while on screen and in a visible tab. A mask decides what may move: foliage sways (canopies, the palm crown, bushes); the photo's own leaf shadows shift with the same wind on the facade, side wall and pavement (a blurred light map is moved, never the surface); the low sun breathes. The storefront, its glass and lettering, the hanging sign and the trunks are outside the mask and measured still (zero pixel change between frames).
- Birds are CSS silhouettes masked to the open sky, so they pass behind the leaves and never cross the building.
- The left and the foot of the frame are darkened for the words; the sun at top left is left to shine.
- Reduced motion: the still photograph, no birds.

## Page rhythm (home)
Storefront hero > brand ticker on night > pick your game (sport tiles with a quiet tilt and light) > new arrivals > the two rooms (golf on night, racket on optic) > Fore Him / Fore Her > the 1 + 1 racket offer on night > brands > stores > customer words > journal > the 3D golf ball and "Game on." > footer with the GAME ON wordmark.

## Motion (all off under reduced motion; everything reads without script)
Splash once per session (any input skips it), split-word headline rises, staggered reveals, count-ups, subtle parallax on the offer photo, tilt and light on the sport tiles, a slow typeset brand ticker, fairway dividers that draw themselves where the ground changes colour, a light sweep across the footer wordmark, cross-page view transitions, a ball tossed into the bag on add. No custom cursor, and no ball that changes sport.

## House rules
No line art or captions over photos. Dividers only where the background colour changes. Nothing cropped inside scrollers.

## Mobile
Centred hero and section heads, full-width stacked buttons, swipe rails, filters in a bottom sheet, the menu button on the right, and the sticky bar in thumb reach.
