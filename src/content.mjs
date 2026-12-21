// content.mjs: Icon Golf & Sports facts as captured from icongolfandsports.ph on 17 December 2026 (audit/raw),
// plus the press facts named in facts/client-facts.json. Client words are kept as captured; anything new is
// glue (labels, buttons) or a draft page marked for Icon's approval. Nothing here is typed from memory.

export const SITE = {
  name: 'Icon Golf & Sports',
  origin: 'https://icongolfandsports.ph',
  // where the concept preview is served (share images point here until the site moves to the origin above)
  preview: 'https://amplifimktgplus.github.io/IconGolfAndSports_redesigned',
  captured: '17 December 2026',
  tagline: 'Game On',
  // home page, "GAME ON!" band (verbatim)
  oneStop: 'A one-stop shop that offers multi-brand sports equipment, apparel, gear, and accessories. It carries premium international brands to meet the needs of athletes and sports enthusiasts in the country',
  // branches page, ABOUT US (verbatim, one typo corrected: "beginnerrs")
  aboutLead: 'The best way to be ready for any sport is to select the best equipment and gear that will provide maximum performance and quality play',
  aboutBody: 'A one-stop shop owned and operated by Asiatraders Corporation. Icon Golf and Sports offers multi-brand sports equipment, apparel, gear, accessories. It carries premium international brands to meet the needs of athletes and sports enthusiasts in the country. Our Tagline "Game On" not only encourages professional players but, at the same time, beginners who are in search of and want to pursue any field of sport.',
  freeShip: 'Free Shipping within NCR. Minimum purchase of P3,500.',
  freeShipBanner: 'Free delivery for website orders above PHP 3,500. Valid for NCR customers only.',
  freeAt: 3500,
  // Icon's live footer still reads "© 2022"; the redesign shows the year it was built (the owner, 21 Dec 2026)
  copyright: `\u00A9 ${new Date().getFullYear()} ICON GOLF & SPORTS`,
};

// home page CONTACT US (verbatim)
export const CONTACT = {
  phone: { label: '(02) 8 709 5591 / 93', tel: ['+63287095591', '+63287095593'] },
  mobile: { label: '0993 785 8255', tel: ['+639937858255'] },
  email: 'onlineorders@asiatraderscorp.com',
  facebook: 'Icon Golf & Sports',
  // the live site names the page but does not link it; this is the "Icon Golf & Sports" page found by web search
  // (18 Dec 2026), whose listing gives icongolfandsports.ph as its website
  facebookUrl: 'https://www.facebook.com/icongolfph',
  instagram: { handle: '@icongolfandsports', url: 'https://www.instagram.com/icongolfandsports/' },
};

// home page marketplace list: the names verbatim (the live site links none of them). The owner asked for them to
// become icons that open each account (18 Dec 2026). Addresses: Lazada's three found by web search (the stores' own
// page titles); Shopee icongolfandsports from the handle the site names. Shopee's Babolat and Dunlop stores and the
// Zalora store could not be confirmed, so until Icon supplies their addresses they open that marketplace's search for
// the store's name (search: true).
export const MARKETS = [
  { where: 'Lazada', key: 'lazada', names: ['ICON GOLF & SPORTS', 'Babolat Philippines', 'Dunlop Sport Ph'],
    urls: ['https://www.lazada.com.ph/shop/icon-golf-sports/', 'https://www.lazada.com.ph/shop/babolat-philippines/', 'https://www.lazada.com.ph/shop/dunlop-sport/'], search: [false, false, false] },
  { where: 'Shopee', key: 'shopee', names: ['icongolfandsports', 'Babolat Philippines', 'Dunlop Sports Ph'],
    urls: ['https://shopee.ph/icongolfandsports', 'https://shopee.ph/search?keyword=babolat%20philippines', 'https://shopee.ph/search?keyword=dunlop%20sports%20ph'], search: [false, true, true] },
  { where: 'Zalora', key: 'zalora', names: ['ICON GOLF & SPORTS'],
    urls: ['https://www.zalora.com.ph/search?q=icon%20golf%20sports'], search: [true] },
];

// home page reviews (verbatim, names masked as on the live site)
export const VOICES = [
  { q: 'Secured packaging. The product arrived safely without dents.. Thank you seller!!!', who: 'Rhema ******' },
  { q: 'Thank you.. your company has a good aftersales service. Kudos!', who: 'Joey ********' },
  { q: 'I am very much satisfied with this product, the kids love it.', who: 'Eric John *****' },
];

// the racket offer, read off the live home-page banner (slide 3)
export const OFFER = {
  title: 'Buy 1 tennis racket, get 1 free item',
  lines: [
    { brand: 'Dunlop', buy: 'Buy one Dunlop (regular-priced) tennis racket', get: '1 PET of AO Tennis Ball' },
    { brand: 'Babolat', buy: 'Buy one Babolat (regular-priced) tennis racket', get: '1 Team All Court Tennis Ball' },
  ],
  valid: 'Valid until December 31, 2026',
};

// branches page (verbatim addresses; hours as captured, written with "to" instead of a dash)
// hours: index 0 = Sunday; [open, close] in minutes after midnight, Manila time
const H = (o, c) => [o * 60, c * 60];
export const STORES = [
  { key: 'sanjuan', name: 'San Juan', label: 'San Juan Branch', place: 'Eton Square, Greenhills', address: 'ICON GOLF - Eton Square Ortigas Avenue, Greenhills Ortigas Avenue, Greenhills, 1502 Metro Manila',
    hoursText: ['Tuesday to Sunday 10:00 AM to 7:00 PM', 'Monday: Closed'], hours: [H(10, 19), null, H(10, 19), H(10, 19), H(10, 19), H(10, 19), H(10, 19)],
    phones: [['0905 247 3100', '+639052473100'], ['(02) 8 470 2434', '+63284702434']], front: 'front-sanjuan', inside: 'store-sanjuan',
    map: 'https://www.google.com/maps/dir/?api=1&destination=ICON+GOLF+-+Eton+Square+Ortigas+Avenue%2C+Greenhills+Ortigas+Avenue+%2C+Greenhills%2C+1502+Metro+Manila' },
  { key: 'alabang', name: 'Alabang', label: 'Alabang Branch', place: 'Westgate Center, Filinvest City', address: 'ICON GOLF & SPORTS, Westgate Center, Filinvest City, Alabang, Muntinlupa, 1781 Metro Manila, Philippines',
    hoursText: ['Monday to Sunday 10:00 AM to 7:00 PM'], hours: [H(10, 19), H(10, 19), H(10, 19), H(10, 19), H(10, 19), H(10, 19), H(10, 19)],
    phones: [['0927 676 1611', '+639276761611'], ['0969 284 6066', '+639692846066']], front: 'front-alabang', inside: 'store-alabang',
    map: 'https://www.google.com/maps/dir/?api=1&destination=ICON+GOLF+%26+SPORTS%2C+Westgate+Center%2C+Filinvest+City%2C+Alabang%2C+Muntinlupa%2C+1781+Metro+Manila%2C+Philippines' },
  { key: 'qc', name: 'Quezon City', label: 'Quezon City Branch', place: 'Corporate 101, Mother Ignacia', address: 'ICON GOLF & SPORTS, Corporate 101 Building, Mother Ignacia St, Quezon City, 1103 Metro Manila',
    hoursText: ['Monday to Saturday 10:00 AM to 7:00 PM', 'Sunday: Closed'], hours: [null, H(10, 19), H(10, 19), H(10, 19), H(10, 19), H(10, 19), H(10, 19)],
    phones: [['0929 334 9251', '+639293349251'], ['(02) 8 400 7336', '+63284007336']], front: 'front-qc', inside: 'store-qc',
    map: 'https://www.google.com/maps/dir/?api=1&destination=ICON+GOLF+%26+SPORTS%2C+Corporate+101+Building%2C+Mother+Ignacia+St%2C+Quezon+City%2C+1103+Metro+Manila' },
  { key: 'makati', name: 'Makati Sports Club', label: 'Makati Sports Club Pro Shop', place: 'Salcedo Village, Makati', address: 'L.P. Leviste corner Gallardo Sts., Salcedo Village Makati City Philippines, 1227',
    hoursText: ['Tuesday & Wednesday 10:00 AM to 7:00 PM', 'Thursday & Friday 10:00 AM to 9:00 PM', 'Saturday 8:00 AM to 7:00 PM', 'Sunday 8:00 AM to 5:00 PM', 'Monday: Closed'],
    hours: [H(8, 17), null, H(10, 19), H(10, 19), H(10, 21), H(10, 21), H(8, 19)],
    phones: [['0915 014 0697', '+639150140697']], front: null, inside: 'store-makati',
    map: 'https://www.google.com/maps/dir/?api=1&destination=L.P.+Leviste+corner+Gallardo+Sts.%2C+Salcedo+Village+Makati+City+Philippines%2C+1227' },
  { key: 'clark', name: 'Clark', label: 'Pampanga Branch', place: 'Clark Cityfront Mall', address: 'ICON GOLF & SPORTS 2/F Clark Cityfront Mall, Clark Freeport Zone, Angeles City',
    hoursText: ['Monday to Sunday 10:00 AM to 9:00 PM'], hours: [H(10, 21), H(10, 21), H(10, 21), H(10, 21), H(10, 21), H(10, 21), H(10, 21)],
    phones: [['0927 317 7904', '+639273177904'], ['(47) 499 4386', '+63474994386']], front: 'front-clark', inside: 'store-clark',
    map: 'https://www.google.com/maps/dir/?api=1&destination=ICON+GOLF+%26+SPORTS+2%2FF+Clark+Cityfront+Mall%2C+Clark+Freeport+Zone%2C+Angeles+City' },
];

// careers page (verbatim)
export const CAREERS = {
  lead: 'Join a team that values passion, dedication, and a commitment to excellence. Whether you are an experienced professional seeking new challenges or a recent graduate eager to make your mark, our doors are open to those who dream big and aspire to achieve greatness.',
  h: 'BE PART OF OUR TEAM!',
  body: 'Take the first step towards a fulfilling and rewarding career. Join us in shaping the future, and let your aspirations soar to new heights. Your adventure awaits!',
  apply: 'mailto:santosc.asiatraderscorp@gmail.com',
};

// size guide page: four charts, titled as printed on each image
export const CHARTS = [
  { img: 'chart-1', title: 'Tennis & Badminton Size Guide' },
  { img: 'chart-2', title: 'G/FORE Size Chart (widths)' },
  { img: 'chart-3', title: "G/FORE Men's Size" },
  { img: 'chart-4', title: "G/FORE Women's Size" },
];

// press (facts/client-facts.json): SunStar Pampanga, 5 July 2023; The Manila Times, 5 July 2023
export const PRESS = {
  source: 'SunStar Pampanga, 5 July 2023',
  url: 'https://www.sunstar.com.ph/pampanga/lifestyle/icon-golf-sports-launches-in-clark-pampanga',
  retail: 'Icon Golf & Sports, the retail store of Asiatraders Corporation (ATC)',
  distrib: 'ATC holds exclusive distributorships for well-known brands like Dunlop, Slazenger, Honma, Babolat, G/Fore, Peter Millar, and Rocket.',
  clark: 'Clark Cityfront Mall, opened 30 June 2023: the 4th branch and the 1st store outside Manila.',
};

// brand display names (the live site sets every brand in capitals)
export const BRAND_NAMES = {
  'AQUA-X': 'AQUA-X', BABOLAT: 'Babolat', 'BE BOGEY': 'Be Bogey', 'BLUE TEES GOLF': 'Blue Tees Golf', BUTTERFLY: 'Butterfly',
  "DAPHNE'S HEADCOVERS": "Daphne's Headcovers", DUNLOP: 'Dunlop', FOOTJOY: 'FootJoy', FRANKLIN: 'Franklin', 'G/FORE': 'G/FORE',
  HONMA: 'Honma', KOVISS: 'Koviss', LOUDMOUTH: 'Loudmouth', LP: 'LP', MCDAVID: 'McDavid', 'PETER MILLAR': 'Peter Millar', PGM: 'PGM',
  ROCKET: 'Rocket', ROCKTAPE: 'RockTape', SLAZENGER: 'Slazenger', SOFSOLE: 'Sof Sole', SPENCO: 'Spenco', TITLEIST: 'Titleist',
  'VOICE CADDIE': 'Voice Caddie', YONEX: 'Yonex', ZOGGS: 'Zoggs',
};
