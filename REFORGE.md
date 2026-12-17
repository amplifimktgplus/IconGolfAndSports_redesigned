# What was kept, changed and added

## Kept
- Every product, price, sale price and badge ("NEW", "On Sale", "with Freebies") as captured on 17 December 2026, at the same addresses (`/products/<name>-p<id>`).
- The full catalogue from a paced harvest (1,498 pages; one request every 5 seconds): 1,265 products with their descriptions, options and stock. 1,242 are listed; 23 are sold out and in no category on the live store, so, as there, they stay out of listings and search but keep their pages. One category page (Iron Covers) timed out twice; its products are reached through their other categories.
- Every category at its address (`/products/<name>-c<id>`), the brand roster, the Sale section, Fore Him and Fore Her (golf shoes and polos), Golf Bags, Stand Bags, Shoes and SX Series.
- The five branches with their addresses, hours and phone numbers; the Careers page and its apply address; the four size charts; the "Game On" tagline; the About Us text; the three customer reviews; the online orders contact details; the official Lazada, Shopee and Zalora store names; the free NCR shipping promo; the racket "Buy 1, get 1 free item" offer read from the live banner.
- The site's own photography: brand campaign images cropped clear of their baked-in banner text, the storefront and in-store photos, the logo.

## Changed
- A total redesign (v4, see docs/DESIGN.md): a clean clubhouse layout in Icon's own navy and blue (sampled from its header) on white, new type (Archivo, self-hosted), depth and restrained motion.
- The racket offer shows the operator's Babolat kit photo (racket, court shoes and bag), kept in its own light.
- Sport tiles: the operator's golf photo sets the look; the other six are AI stills made in the operator's ChatGPT to match it (one athlete seen from behind, head to mid-thigh, golden side light, plain kit with no logos), labelled AI. All seven are cropped to the tile and given one grade (tools/tile_grade.py), as are the operator's photos in the Fore Him / Fore Her panels (golf shoes, golf polos).
- Branches: each branch shows its own interior photo, paired as Icon's branches page pairs them (an earlier preview showed them one branch off), and the Makati Sports Club card now has its photo. All ten location photos (interiors and storefronts) share one cinematic grade (tools/cine_grade.py).
- Journal photos: five free photos from Pexels (Pexels license: free to use, no attribution needed), found by web search and given the same cinematic grade: a tennis racket on court (pexels.com/photo/36423227), a pickleball paddle (38208389), a golf bag (15376335), a golfer's shoes on a putting green (32031151), a padel racket and ball (35646550).
- The brand logos Icon's store shows, cut from their backgrounds and shown in one colour: in a two-row band under the hero, the shop-by-brand carousel on the home page (each brand's flagship product over its logo), the brands page and each brand page.
- The home page opens on the storefront photograph Icon supplied, full bleed at its own distance view, with swaying trees, moving leaf shadows and birds in the sky; the storefront itself never moves.
- Categories never open on a wall of sub-category tiles: every category, brand, sport and type page shows its products with prices and an add button straight away. A category with nothing under it forwards to the nearest one that has products.
- New ways in: shop by sport and type, shop by brand A to Z, him / her, new arrivals, search with instant results, filters and sort.
- Store hours are written with "to" instead of a dash; the phone links dial each number separately (the live links joined two numbers into one).
- One shared photo grade (crisp, sun-drenched editorial: deep fairway greens, warm highlights, lifted blacks) on lifestyle and store photos. Product photos are untouched.

## Added (wording to be approved by Icon)
- Corporate and team orders, the Clubhouse journal (five buying guides), FAQ, Delivery and pick-up, Contact and About pages, all labelled as drafts where the wording is new.
- Pick-up at a branch, shown as proposed in the bag and on product pages.
- AI images, all made with ChatGPT in the operator's account, with no text or logos, labelled `data-ai="generated"` on the page and in their metadata (prompts in assets/generated/prompts.json): six athlete stills for the sport tiles (matched to the operator's golf photo), and the earlier mood stills used in the menus and elsewhere (no people).

## Left out
- Checkout and payment: the bag hands over to the live store, item by item.
- The return policy text: the live store loads it with script, so it could not be captured; the page links to the live policy.
- Low-resolution promotional banners with baked-in text.

## For launch
- Connect the bag to the store's checkout and payments; confirm pick-up at a branch; approve the draft pages; re-check prices and stock on the day.
