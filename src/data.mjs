// data.mjs: the captured catalogue, shaped for the redesign. Every product, price, badge and category comes from
// src/data/catalog.json (tools/parse.mjs over audit/raw). This module only DERIVES: the brand each product sits
// under, its sport, its type and who it is cut for, so the site can be shopped by sport, brand or him/her.
import fs from 'node:fs';
import { BRAND_NAMES } from './content.mjs';

const RAW = JSON.parse(fs.readFileSync(new URL('./data/catalog.json', import.meta.url), 'utf8'));
export const SPLASH = fs.existsSync(new URL('./data/splash.json', import.meta.url)) ? JSON.parse(fs.readFileSync(new URL('./data/splash.json', import.meta.url), 'utf8')) : null;
export const LOGOS = fs.existsSync(new URL('./data/brand-logos.json', import.meta.url)) ? JSON.parse(fs.readFileSync(new URL('./data/brand-logos.json', import.meta.url), 'utf8')) : {};
const IMGS = fs.existsSync(new URL('./data/images.json', import.meta.url)) ? JSON.parse(fs.readFileSync(new URL('./data/images.json', import.meta.url), 'utf8')) : {};
export const CAPTURED = RAW.capturedAt;
export const IMAGES = IMGS;

export const C = new Map(RAW.categories.map((c) => [c.id, c]));
const kidsOf = (c) => (c.children || []).map((i) => C.get(i)).filter(Boolean);
export const SALE_ID = 162306501;
export const isBrandName = (n) => Object.prototype.hasOwnProperty.call(BRAND_NAMES, String(n || '').toUpperCase());

// top of the tree: categories without a parent in the capture
const TOP = [...C.values()].filter((c) => !c.parent || !C.has(c.parent));
export const BRAND_CATS = TOP.filter((c) => isBrandName(c.name)).sort((a, b) => a.name.localeCompare(b.name));
const brandOfCat = (c) => { let k = c, n = 0; while (k && n++ < 8) { if (isBrandName(k.name) && (!k.parent || !C.has(k.parent))) return k; k = C.get(k.parent); } return null; };
const chainNames = (c) => { const out = []; let k = c, n = 0; while (k && n++ < 8) { out.unshift(k.name); k = C.get(k.parent); } return out; };

// ---------------------------------------------------------------- sports and types
// order matters: the first sport whose words match wins; brand defaults settle the rest
export const SPORTS = [
  { key: 'golf', name: 'Golf', world: 'golf', ball: 'golf' },
  { key: 'tennis', name: 'Tennis', world: 'racket', ball: 'tennis' },
  { key: 'pickleball', name: 'Pickleball', world: 'racket', ball: 'pickleball' },
  { key: 'padel', name: 'Padel', world: 'racket', ball: 'padel' },
  { key: 'badminton', name: 'Badminton', world: 'racket' },
  { key: 'table-tennis', name: 'Table Tennis', world: 'racket' },
  { key: 'swim', name: 'Swim', world: 'more' },
  { key: 'team-sports', name: 'Basketball & Volleyball', world: 'more' },
  { key: 'support', name: 'Support & Recovery', world: 'more' },
];
const GOLF_BRANDS = ['HONMA', 'TITLEIST', 'FOOTJOY', 'G/FORE', 'PETER MILLAR', 'LOUDMOUTH', 'PGM', 'KOVISS', 'BE BOGEY', 'BLUE TEES GOLF', 'VOICE CADDIE', "DAPHNE'S HEADCOVERS"];
const SUPPORT_BRANDS = ['MCDAVID', 'ROCKTAPE', 'LP', 'SOFSOLE', 'SPENCO'];
const BRAND_SPORT = { BABOLAT: 'tennis', DUNLOP: 'tennis', SLAZENGER: 'tennis', YONEX: 'badminton', FRANKLIN: 'pickleball', BUTTERFLY: 'table-tennis', ROCKET: 'table-tennis', ZOGGS: 'swim', 'AQUA-X': 'swim' };
function sportOf(text, brand) {
  const t = ` ${text} `;
  if (GOLF_BRANDS.includes(brand)) return 'golf';
  if (SUPPORT_BRANDS.includes(brand)) return 'support';
  if (/TABLE TENNIS|PING PONG|TT BAT|BLADE RUBBER/.test(t)) return 'table-tennis';
  if (/PICKLE/.test(t)) return 'pickleball';
  if (/PADEL/.test(t)) return 'padel';
  if (/BADMINTON|SHUTTLE/.test(t)) return 'badminton';
  if (/BASKETBALL|VOLLEYBALL/.test(t)) return 'team-sports';
  if (/SWIM|GOGGLE|KICKBOARD/.test(t)) return 'swim';
  if (/TENNIS|SQUASH/.test(t)) return 'tennis';
  if (/\bGOLF\b|DRIVER|FAIRWAY|PUTTER|CADDIE|HEADCOVER/.test(t)) return 'golf';
  return BRAND_SPORT[brand] || 'tennis';
}
// types per sport: [key, label, test]; the first match wins, the last is the catch-all
const TY = (key, name, re) => ({ key, name, re });
export const TYPES = {
  golf: [TY('headcovers', 'Headcovers', /COVER/), TY('shoes', 'Golf Shoes', /SHOE|TRAINER|GALLIVAN|G\.?112|G-?18|MG4|KILTIE|G-?DRIVE|G-?SLIDE|SPIKE|FOOTWEAR|LOAFER|SNEAKER/),
    TY('apparel', 'Apparel', /POLO|SHIRT|SHORT|PANT|SKORT|SKIRT|DRESS|VEST|JACKET|PULLOVER|HOOD|SWEAT|LAYER|APPAREL|TROUSER|JOGGER|BELT|\bCAPS?\b|HAT|VISOR|SOCK|BEANIE|QUARTER ZIP|CREWNECK|TEE\b/), TY('gloves', 'Gloves', /GLOVE/),
    TY('bags', 'Golf Bags', /BAG|CADDIE|TOUR CASE|POUCH|TRAVEL COVER/), TY('balls', 'Golf Balls', /GOLF BALLS?\b|\bBALLS?\b(?! CASE| MARKER)/),
    TY('drivers', 'Drivers', /DRIVER/), TY('fairway-woods', 'Fairway Woods', /FAIRWAY|\bWOODS?\b/), TY('utility', 'Utility & Hybrids', /UTILITY|HYBRID/), TY('irons', 'Irons', /\bIRONS?\b/), TY('wedges', 'Wedges', /WEDGE/), TY('putters', 'Putters', /PUTTER/),
    TY('tech', 'Rangefinders & Tech', /RANGEFINDER|GPS|SPEAKER|LAUNCH|SERIES 4|L6|VOICE CADDIE|BLUE TEES/), TY('training', 'Training', /TRAINING|NET\b|NETS|MAT\b|MATS|PUTTING|CORRECTOR|SWING|ALIGNMENT/), TY('accessories', 'Accessories', /./)],
  tennis: [TY('strings', 'Strings', /STRING/), TY('bags', 'Bags', /\bBAGS?\b|BACKPACK|RACKET HOLDER|RH\d/), TY('shoes', 'Shoes', /SHOE|COURT SHOES|PROPULSE|JET MACH|SFX|FOOTWEAR/), TY('balls', 'Balls', /\bBALLS?\b(?! KEY)|PET OF|CAN\b|SHORTEX|AUSTRALIAN OPEN/),
    // apparel is tested before rackets: the racket test takes the line names (AERO, STRIKE, DRIVE), which Babolat's
    // Aero short, tee and cap also carry, so they were filed as rackets (the owner, 21 Dec 2026)
    TY('apparel', 'Apparel', /SHIRT|SHORT|SKIRT|DRESS|APPAREL|POLO|TEE\b|JACKET|\bCAPS?\b|VISOR|SOCK|WRISTBAND|HEADBAND/), TY('rackets', 'Rackets', /RACKET|RACQUET|SERIES|PURE |EVOKE|EVO |BOOST|\bFX\b|\bSX\b|\bCX\b|TRISTORM|WIMBLEDON|AERO|STRIKE|DRIVE/), TY('accessories', 'Grips & Accessories', /./)],
  pickleball: [TY('paddles', 'Paddles', /PADDLE/), TY('balls', 'Balls', /\bBALLS?\b/), TY('bags', 'Bags', /\bBAGS?\b|BACKPACK/), TY('accessories', 'Accessories', /./)],
  padel: [TY('racquets', 'Racquets', /RACQUET|RACKET|VIPER|STIMA|AIR|TECHNICAL|COUNTER/), TY('balls', 'Balls', /\bBALLS?\b/), TY('bags', 'Bags', /\bBAGS?\b/), TY('accessories', 'Accessories', /./)],
  badminton: [TY('strings', 'Strings', /STRING/), TY('shuttlecocks', 'Shuttlecocks', /SHUTTLE/), TY('bags', 'Bags', /\bBAGS?\b|BACKPACK/), TY('shoes', 'Shoes', /SHOE/), TY('rackets', 'Rackets', /RACKET|RACQUET|SET\b/), TY('apparel', 'Apparel', /SHIRT|SHORT|SKIRT|APPAREL|TEE\b|SOCK/), TY('accessories', 'Accessories', /./)],
  'table-tennis': [TY('tables', 'Tables', /\bTABLE\b(?! TENNIS (BAT|BALL|BLADE|RUBBER|SET|NET|ROBOT))|TABLE \d/), TY('balls', 'Balls', /\bBALLS?\b/), TY('bats', 'Bats & Blades', /\bBATS?\b|BLADE|RACKET|PADDLE|RUBBER|SET\b/), TY('accessories', 'Accessories', /./)],
  swim: [TY('goggles', 'Goggles', /GOGGLE|MASK/), TY('caps', 'Swim Caps', /\bCAP\b|CAPS/), TY('training', 'Training Aids', /KICK|BOARD|PULL|FIN|BUOY/), TY('accessories', 'Accessories', /./)],
  'team-sports': [TY('basketball', 'Basketballs', /BASKETBALL/), TY('volleyball', 'Volleyballs', /VOLLEYBALL/), TY('accessories', 'Accessories', /./)],
  support: [TY('supports', 'Sleeves & Supports', /SLEEVE|SUPPORT|BRACE|GUARD|STRAP|WRAP|COMPRESSION/), TY('tape', 'Tape', /TAPE/), TY('insoles', 'Insoles & Laces', /INSOLE|LACE|ARCH|HEEL|FOOT/), TY('accessories', 'Accessories', /./)],
};
const genderOf = (t) => (/\bWOMEN'?S?\b|\bWMNS\b|\bLADIES\b|\bLADY\b|\bGIRLS?\b|FORE HER/.test(t) ? 'her' : /\bMEN'?S?\b|\bMENS\b|\bBOYS?\b|FORE HIM/.test(t) ? 'him' : null);

// ---------------------------------------------------------------- products
const up = (s) => String(s || '').toUpperCase().replace(/[\u2019']/g, "'");
const brandGuess = (name) => { const N = up(name); return Object.keys(BRAND_NAMES).sort((a, b) => b.length - a.length).find((b) => N.startsWith(b) || N.startsWith(b.replace(/[^A-Z]/g, '')) || N.startsWith(b.split(' ')[0] + ' ')) || null; };
const nodash = (t) => String(t || '').replace(/\s*\u2014\s*/g, ' - ');
export const ALL_PRODUCTS = RAW.products.map((p0, i) => {
  const p = { ...p0, name: nodash(p0.name), desc: nodash(p0.desc), labels: (p0.labels || []).map(nodash) };
  const cats = (p.cats || []).map((id) => C.get(id)).filter(Boolean);
  const nonSale = cats.filter((c) => !chainNames(c).some((n) => /SALE/.test(up(n))));
  const bcat = (nonSale.map(brandOfCat).find(Boolean)) || cats.map(brandOfCat).find(Boolean) || null;
  const brandKey = bcat ? up(bcat.name) : brandGuess(p.name);
  const words = [up(p.name), ...cats.flatMap((c) => chainNames(c).map(up))].join(' ').replace(/[-_/]/g, ' ');
  const sport = sportOf(words, brandKey);
  const nameAndLeaf = [up(p.name), ...cats.map((c) => up(c.name))].join(' ').replace(/[-_]/g, ' ');
  const type = TYPES[sport].find((t) => t.re.test(nameAndLeaf));
  const labels = p.labels || [];
  return {
    id: p.id, path: p.path, name: p.name, price: p.price, compare: p.compare && p.compare > p.price ? p.compare : null,
    labels, isNew: labels.some((l) => /^new$/i.test(l)), gift: labels.some((l) => /freebie/i.test(l)) || /freebie/i.test(p.name),
    sale: !!(p.compare && p.compare > p.price) || labels.some((l) => /sale/i.test(l)),
    images: p.images || [], gallery: p.gallery || [], desc: p.desc || '', options: (p.options || []).filter((o) => o.v && o.v.length),
    inStock: p.inStock !== false, stockText: p.stockText || '', pdp: !!p.pdp,
    brandKey, brand: brandKey ? BRAND_NAMES[brandKey] || brandKey : '', brandCat: bcat ? bcat.id : null,
    sport, type: type ? type.key : 'accessories', gender: genderOf(nameAndLeaf + ' ' + words), cats: cats.map((c) => c.id), ord: i,
    local1: fs.existsSync(new URL(`./assets/p/${p.id}.webp`, import.meta.url)), local2: fs.existsSync(new URL(`./assets/p/${p.id}-2.webp`, import.meta.url)),
  };
});
// the live store hides sold-out products from its category lists; a product that no list carries and that is sold out
// stays out of listings, counts and search here too (its page is still built, at its live address)
export const PRODUCTS = ALL_PRODUCTS.filter((p) => p.cats.length || p.inStock);
export const P = new Map(ALL_PRODUCTS.map((p) => [p.id, p]));
// featured order: new first, then sale, then in stock, then newest listing id
export const featured = (list) => [...list].sort((a, b) => (b.isNew - a.isNew) || (b.gift - a.gift) || (b.inStock - a.inStock) || (b.sale - a.sale) || (b.id - a.id));

// every product under a category, its own and its descendants'
const memo = new Map();
export function under(c) {
  if (memo.has(c.id)) return memo.get(c.id);
  memo.set(c.id, []);
  const set = new Set((c.products || []).filter((id) => P.has(id)));
  for (const k of kidsOf(c)) for (const p of under(k)) set.add(p.id);
  const out = featured([...set].map((id) => P.get(id)));
  memo.set(c.id, out); return out;
}
export const kids = kidsOf;
// a category with nothing under it forwards to the nearest ancestor that has products
export function forwardOf(c) { let k = C.get(c.parent), n = 0; while (k && n++ < 8) { if (under(k).length) return k; k = C.get(k.parent); } return null; }

export const bySport = (key) => featured(PRODUCTS.filter((p) => p.sport === key));
export const byType = (sport, type) => featured(PRODUCTS.filter((p) => p.sport === sport && p.type === type));
export const byBrand = (key) => featured(PRODUCTS.filter((p) => p.brandKey === key));
export const NEW = featured(PRODUCTS.filter((p) => p.isNew));
export const GIFT = featured(PRODUCTS.filter((p) => p.gift));
export const SALE = featured(PRODUCTS.filter((p) => p.sale));
export const forGender = (g) => featured(PRODUCTS.filter((p) => p.gender === g));
export const typesIn = (sport) => TYPES[sport].map((t) => ({ ...t, items: byType(sport, t.key) })).filter((t) => t.items.length);
export const SPORT_LIST = SPORTS.map((s) => ({ ...s, items: bySport(s.key) })).filter((s) => s.items.length);
export const BRANDS = BRAND_CATS.map((c) => ({ key: up(c.name), name: BRAND_NAMES[up(c.name)] || c.name, cat: c, items: byBrand(up(c.name)) }));
export const STATS = { products: PRODUCTS.length, categories: C.size, brands: BRANDS.filter((b) => b.items.length).length };
