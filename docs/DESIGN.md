# Clubhouse, with game: the design system (v4)

**Idea.** The calm, premium clubhouse layout (white grounds, product on clean shelves, one clear action per section) carries Icon's own energy: wide athletic headlines in expanded caps, Icon's own navy bands and Icon blue used sparingly, and "Game On", Icon's tagline, as the voice. The site opens on an Icon storefront at golden hour, alive: the trees sway, their shadows move across the facade and the pavement, and birds cross the sky. The ball from the ICON logo (its O is a golf ball) is the device: the splash, where the logo assembles itself (the ball drops into the O and bounces, I, C and N rise in, GOLF & SPORTS settles), the O of the footer wordmark, and one 3D golf ball to spin at the close. It stays a golf ball.

## Tokens (src/styles/icon.css, over base.css and v3.css)
| token | value | use |
|---|---|---|
| paper / paper-2 | #FFFFFF / #F2F4F7 | light grounds, product shelves |
| ink / ink-2 / ink-3 | #111 / #3A4250 / #5B6472 | text |
| night | #152130 | Icon navy: dark bands, promo bar, footer (sampled from Icon's header) |
| blue | #3E87C6 | Icon blue: large accents, lines, dots (sampled from Icon's header) |
| blue-ink | #306FA6 | small blue text on white or light grey (5.3:1 / 4.8:1), button fills with white text, the racket room |
| sky | #6DA4D4 | small blue text and accents on navy (6.1:1) |
| sale | #B3261E | sale prices only |

Type: Archivo, one self-hosted variable font. Headlines, prices and scoreboard numbers in expanded caps (font-stretch 125%, weight 800); text and labels at normal width; the accent word in a heading is the same face at weight 300 in Icon blue. Buttons are pills: Icon blue-ink with white text, or outlined.

## Brand logos (tools/brand_logos.py)
The logos are the brand images Icon's own store shows (its category images), cut from their backgrounds into one transparent PNG per brand (src/assets/brands/). CSS shows them white on navy or ink on white, sized by aspect ratio so wide and tall marks read at the same weight. RockTape is cropped to its whole wordmark, above its tagline; Loudmouth keeps its letter fill without the outline. Every logo keeps the same clear margin, even where Icon's image runs the mark to its edge. They appear in the two-row band under the hero (golf, then racket and more, logos only, moving in opposite directions), the shop-by-brand carousel, the brands page and each brand page's header.

## Shop by brand: the concave carousel (src/styles/concave.css, site.js [data-concave])
A ring of brand cards seen from inside: every card stands on the inside of a cylinder, so the cards at the sides turn in and come forward, with a soft reflection under them. Each card is a link: the brand's flagship in-stock photo (its dearest in-stock product with a local photo; PGM skips its range mat) over the brand's own logo. Under the ring, the front brand's name and product count link to its page, with previous / next and a counter. Drag or swipe sideways, use the arrow keys or the buttons; a side card clicked comes round to the front, the front card opens its brand; it loops and opens on the brand with the most products. It fans open the first time it comes into view; under reduced motion it moves without easing; without script it is a row that scrolls sideways.

## The storefront hero (src/scripts/hero.js, tools/hero_mask.py)
- The operator's photograph, full bleed, never cropped closer than its own distance view: on phones the whole picture shows and the words sit below it.
- One WebGL pass at about 30 fps, only while on screen and in a visible tab. A mask decides what may move: foliage sways (canopies, the palm crown, bushes); the photo's own leaf shadows shift with the same wind on the facade, side wall and pavement (a blurred light map is moved, never the surface); the low sun breathes. The storefront, its glass and lettering, the hanging sign and the trunks are outside the mask and measured still (zero pixel change between frames).
- Birds are a drawn sprite (tools/bird_sprite.py: a small 3D bird, three wingbeats that bend at the wrist and a gull-wing glide, seen three-quarters from below) masked to the open sky, so they pass behind the leaves and never cross the building. Each bird flaps then glides, or flaps steadily, on its own beat; it rises a little as it flaps and sinks as it glides; smaller birds are farther, so hazier and slower.
- The left and the foot of the frame are darkened for the words; the sun at top left is left to shine.
- Reduced motion: the still photograph, no birds.

## Page rhythm (home)
Storefront hero > brand logo band on navy (golf row, racket row) > pick your game (sport tiles: one athlete each, seen from behind in golden side light, head to thigh, matched to the golf photo; a quiet tilt and light) > new arrivals > the two rooms, reactive (golf on navy, racket on Icon blue: the room under the pointer opens wider, a soft light follows the pointer, every row previews a real product from its category in a card that follows the pointer, and shows its count and lowest price; on touch, each row shows its thumbnail) > Fore Him / Fore Her > the 1 + 1 racket offer on night > brands > stores > customer words > journal > the 3D golf ball and "Game on." > footer with the GAME ON wordmark.

## Motion (all off under reduced motion; everything reads without script)
"Game on." (hero, close, footer wordmark, sticky bar) answers the pointer: each letter's weight follows its distance from the pointer, light right under it, with a gaussian falloff (Archivo's weight axis, eased per frame); a soft sweep crosses each one once when it first comes into view, so touch screens see it too. Screen readers get the whole words. Splash once per session, the ICON logo assembling itself (any input skips it), split-word headline rises, staggered reveals, count-ups, tilt and light on the sport tiles, the closing golf ball lit from the side so its dimples read, two slow logo rows moving in opposite directions (paused on hover or focus), a light sweep across the footer wordmark, cross-page view transitions, a ball tossed into the bag on add. No custom cursor, and no ball that changes sport.

## Photo grades
Sport tiles and the Fore panels: one sun-drenched grade (tools/tile_grade.py). Branch photos and journal photos: one cinematic grade (tools/cine_grade.py): exposure and white balance evened out, a filmic curve with lifted blacks and soft highlights, cool shadows and warm highlights, saturation eased, a faint vignette and a fine seeded grain. Product photos stay as the brands shot them.

## Menus
Hover opens a menu after 140 ms and switches at once between menus; it stays open while the pointer travels into the panel and closes 220 ms after the pointer leaves both. The dimmer sits under the header, so the menu buttons stay usable while a menu is open. A click just after a hover-open keeps the menu open; Escape, the dimmer or a second click closes it. Each menu ends on a feature card.

## House rules
No line art or captions over photos. Straight edges between sections: no wavy dividers (the owner's call). Every corner is 4pt (src/styles/radius.css, loaded last); dots and other circles stay round, and bands that run to the edge of the screen, and drawers docked to it, stay square. Nothing cropped inside scrollers.

## Mobile
Centred hero and section heads, full-width stacked buttons, swipe rails, filters in a bottom sheet, the menu button on the right, and the sticky bar in thumb reach.
