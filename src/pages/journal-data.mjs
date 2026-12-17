// journal-data.mjs: The Clubhouse journal. The live site has no guides; these are DRAFT pages written for the
// pitch (general equipment guidance, no claims about Icon's services, stock or staff) and every one is labelled
// as a draft for Icon's approval. Product names and series mentioned are ones Icon's own catalogue carries.
export const GUIDES = [
  {
    slug: 'choosing-a-tennis-racket', kicker: 'Tennis', title: 'How to choose a tennis racket', img: 'journal-tennis', fallback: 'launch-spin',
    dek: 'Head size, weight, balance and string pattern, in plain words.', shop: [['Tennis rackets', '/sports/tennis/rackets/'], ['Tennis strings', '/sports/tennis/strings/']],
    body: `<p>Four numbers decide how a racket plays. Learn them once and every spec sheet reads like a map.</p>
<h2>Head size</h2><p>Larger heads, around 100 to 110 square inches, give a bigger sweet spot and easy depth. Smaller heads, around 95 to 98, trade that forgiveness for control, which suits players who already make their own pace.</p>
<h2>Weight</h2><p>Lighter frames swing fast and are kinder to a developing arm. Heavier frames, about 300 grams and up unstrung, stay stable when an opponent hits hard.</p>
<h2>Balance</h2><p>Head-light rackets feel quick at the net. Head-heavy rackets add power for shorter, compact swings from the baseline.</p>
<h2>String pattern</h2><p>An open 16 by 19 pattern helps the ball grip the strings for spin. A denser 18 by 20 pattern gives a flatter, more controlled ball.</p>
<h2>How the families line up</h2><p>Brands group frames by feel. Babolat's Pure Aero leans to spin, Pure Drive to power and Pure Strike to control. Dunlop's SX leans to spin, FX to power and CX to control. Start with the family that matches how you like to win points, then pick the weight.</p>
<h2>Grip size</h2><p>Measure from the middle crease of your palm to the tip of your ring finger. Between two sizes, choose the smaller one and build it up with an overgrip.</p>`,
  },
  {
    slug: 'pickleball-paddles', kicker: 'Pickleball', title: 'Pickleball paddles: power, control and feel', img: 'journal-pickleball', fallback: 'hero-racket',
    dek: 'What weight, core thickness and shape change on court.', shop: [['Pickleball paddles', '/sports/pickleball/paddles/']],
    body: `<p>Paddles look alike from across the court. Up close, three choices change how the ball comes off the face.</p>
<h2>Weight</h2><p>Midweight paddles suit most players. Lighter ones react faster in kitchen exchanges; heavier ones drive through the ball and steady your blocks.</p>
<h2>Core thickness</h2><p>A thicker core softens the feel and keeps dinks and drops under control. A thinner core plays livelier and adds pop to drives and put-aways.</p>
<h2>Shape</h2><p>Standard shapes give the widest sweet spot. Elongated shapes add reach and leverage for players who like to attack from the baseline.</p>
<h2>Face</h2><p>Textured faces grab the ball for spin on serves and rolls. Check the grip size too: a grip you can hold relaxed is a grip you can hold for three games.</p>`,
  },
  {
    slug: 'golf-bags-explained', kicker: 'Golf', title: 'Golf bags explained: caddie, stand, Boston and tour cases', img: 'journal-bags', fallback: 'golf-bags',
    dek: 'Which bag fits the way you play the course.', shop: [['Golf bags', '/sports/golf/bags/']],
    body: `<p>The right bag depends on who carries it and how far it travels.</p>
<h2>Caddie bags</h2><p>Large, structured and full of pockets, built to ride on a cart or on a caddie's shoulder. The classic choice for club rounds when someone else does the carrying.</p>
<h2>Stand bags</h2><p>Lighter, with legs that swing out when you set the bag down. Made for the range, walking rounds and players who carry their own clubs.</p>
<h2>Boston bags</h2><p>A clubhouse duffel for shoes, a change of clothes and everything that rides with you to the locker room.</p>
<h2>Tour cases and travel covers</h2><p>Padded protection for flights and road trips. Pack headcovers on your woods and the driver before the bag goes in.</p>`,
  },
  {
    slug: 'spiked-or-spikeless', kicker: 'Golf', title: 'Golf shoes: spiked or spikeless?', img: 'journal-shoes', fallback: 'fore-her',
    dek: 'Grip, comfort and where each one shines.', shop: [['Golf shoes', '/sports/golf/shoes/'], ['Size guide', '/icon-size-guide/']],
    body: `<p>Both kinds keep your feet planted. The difference is how much grip you need and how far you walk in them.</p>
<h2>Spiked</h2><p>Replaceable cleats bite into wet morning grass and steep lies. Players with fast swings and anyone who plays early tee times feel the difference.</p>
<h2>Spikeless</h2><p>Rubber lugs give dependable grip on dry fairways and stay comfortable from the first tee to the clubhouse and the car park.</p>
<h2>Getting the fit right</h2><p>Try shoes on later in the day, in the socks you play in, with about a thumb's width at the toe. Width matters as much as length: G/FORE's chart runs from extra narrow to ultra wide, so check it in the size guide.</p>`,
  },
  {
    slug: 'padel-racquet-shapes', kicker: 'Padel', title: 'Padel racquets: round, teardrop or diamond', img: 'journal-padel', fallback: 'hero-racket',
    dek: 'Balance and sweet spot, shape by shape.', shop: [['Padel racquets', '/sports/padel/racquets/']],
    body: `<p>A padel racquet's shape tells you where its weight sits and how forgiving it is.</p>
<h2>Round</h2><p>Low balance and the largest sweet spot. Forgiving and easy to control, a natural first racquet.</p>
<h2>Teardrop</h2><p>Balanced between head and handle, mixing power with control. The all-rounder for players finding their game.</p>
<h2>Diamond</h2><p>Head-heavy with a higher sweet spot for maximum power overhead. Built for confident, attacking players.</p>`,
  },
];
