# Icon Golf & Sports: design concept

A redesign concept for [icongolfandsports.ph](https://icongolfandsports.ph/), prepared for Icon Golf & Sports.

**Preview:** https://amplifimktgplus.github.io/IconGolfAndSports_redesigned/

This is a presentation build. Every page is marked `noindex`. Products, prices, badges and categories were captured from icongolfandsports.ph on 17 December 2026. Checkout hands over to the live store.

## What is in it

| | |
|---|---|
| Products | every captured product, each on its own page at its current address, with price, sale price, badges and photos |
| Categories | every captured category at its current address. Each opens on its products; one with none forwards to the nearest one that has some |
| Shop by sport | golf, tennis, pickleball, padel, badminton, table tennis, swim and more, each split by type |
| Shop by brand | every brand page opens on its products |
| Fore Him / Fore Her | the live home page's shoe and polo shortcuts, plus a page each for him and her |
| Stores | all five branches with hours, phone numbers, directions and an open-now status worked out in Manila time |
| Information pages | size guide, return policy, careers, about, contact, delivery and pick-up, FAQ |
| New pages (drafts for Icon's approval) | corporate and team orders, the Clubhouse journal (five buying guides) |

The bag, quick add, search, filters, sort and store status all work in the browser.

## Concept: Clubhouse, with game

A calm, premium clubhouse layout carrying Icon's own energy: wide athletic headlines in Archivo, Icon's navy and blue on white, the real brand logos, with "Game On" as the voice. The home page opens on an Icon storefront at golden hour, alive: trees sway, leaf shadows move across the facade and pavement, birds cross the sky, and the storefront itself never moves. The golf ball from the ICON logo is the brand device: the splash, the O of the footer wordmark, and one 3D golf ball at the close. See [docs/DESIGN.md](docs/DESIGN.md).

## Build

```
node tools/harvest.mjs          # paced capture of the live store (one request every 5 s)
node tools/parse.mjs            # audit/raw -> src/data/catalog.json
python3 -I tools/images.py brand|photos|generated|products
node src/build.mjs              # src -> dist
```

Node builtins only, no dependencies. `main` holds the source. `gh-pages` holds the built site.

Icon Golf & Sports names, logos, photos and product content belong to Icon Golf & Sports and the brands it carries. Mood photos marked `data-ai="generated"` were generated for this concept and show no real person, place or product of Icon's.
