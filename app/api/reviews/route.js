import { NextResponse } from 'next/server';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';
export const maxDuration = 30;

/* =====================================================================
   SETTINGS (Cost Optimized, Fast & Hard-Locked Model)
   ===================================================================== */
const MODEL = 'gemini-3.5-flash-lite'; // Hard-locked: sabse fast aur sasta model
const MAX_ROUNDS = 2;                   // 1 single call; fail hone par sirf 1 retry round
const CALL_TIMEOUT_MS = 12000;          // 12 second timeout
const MAX_OUTPUT_TOKENS = 560;          // 1 to 8 lines ke liye proper token cap
const HISTORY_SIZE = 120;               // Server memory: pichhle 120 reviews track honge
const RECENT_WINDOW = 25;               // Lagatar 25-50 reviews me pattern repeat nahi hoga

/* =====================================================================
   BUSINESS PACK  (Client: Shri Mahesh Road Lines Mawana, Uttar Pradesh)
   Verified Address: Behind Police Station (Moh Hiralal), Mawana,
                     Uttar Pradesh 250401
   Verified Phones: +91 77679 24665, +91 98973 93281
   GST ID: 09ABPPR3716C1ZI | Rating: 5.0★ | Hours: Mon–Sun 9:00 AM – 6:00 PM
   Branch Network & Complete Daily Parcel Route Coverage (from Official Card):
   - Head Office (H.O.): B-203, Near Rastogi Transport, Transport Nagar, Meerut (250002)
   - Branch Office (B.O.): 248 Kamla Market, Opp. Bajaj Electricals, Near New Delhi Railway Station, New Delhi (110002)
   - Branch Office (B.O.): Near Arya Samaj Mandir, New Arya Nagar, Ghaziabad
   - Company Office (C.O.): Moh Hiralal, Near / Behind Police Station, Mawana (250401)
   - Complete Daily Parcel Service Route (12+ Towns & Hubs):
     Delhi · Modinagar · Muradnagar · Ghaziabad · Meerut · Mawana ·
     Kila P. Garh (Kila Parikshitgarh) · Phalawda · Behsuma ·
     Ramraj · Miranpur · Jansath · Hastinapur
   - Core Services:
     Daily parcel booking & dispatch, goods transportation & commercial cargo,
     shopkeeper/trader consignment delivery, safe damage-free handling,
     timely transit and GST-registered billing
   ===================================================================== */
const OWNER_NAME = process.env.OWNER_NAME || 'Shri Mahesh Road Lines team';
const SHOP_WORD = 'goods transportation, daily parcel and logistics service';
const PRODUCT_WORD = 'daily parcel service, goods transportation, commercial cargo or transport booking across Delhi, Ghaziabad, Meerut, Mawana, Hastinapur, Kila Parikshitgarh, Phalawda, Behsuma, Ramraj, Miranpur and Jansath';

// Transport Route & Service Category groups (MODEL_SERIES):
const MODEL_SERIES = [
  { n: 'daily parcel|parcel|booking|dispatch|consignment|bilty',                   w: 10, variants: [['Daily Parcel Service', 5], ['Fast Parcel Booking & Dispatch', 4]] },
  { n: 'delhi|kamla market|ghaziabad|modinagar|muradnagar',                         w: 10, variants: [['Delhi (Kamla Market) to Mawana Parcel', 5], ['Ghaziabad, Modinagar & Muradnagar Route', 4]] },
  { n: 'meerut|transport nagar|mawana|police station|hiralal',                      w: 10, variants: [['Meerut (Transport Nagar) – Mawana Transport', 5], ['Mawana Goods Transport Service', 4]] },
  { n: 'hastinapur|kila parikshitgarh|kila p garh|phalawda|behsuma',                w: 9,  variants: [['Hastinapur & Kila Parikshitgarh Route', 5], ['Phalawda & Behsuma Parcel Service', 4]] },
  { n: 'miranpur|ramraj|jansath|muzaffarnagar|bijnor road',                         w: 9,  variants: [['Miranpur, Ramraj & Jansath Parcel Route', 5]] },
  { n: 'commercial|cargo|goods|shopkeeper|trader|gst|safe handling|timely',         w: 8,  variants: [['Commercial Goods & Trader Cargo', 4], ['GST-Billed Safe & Timely Delivery', 4]] },
];

// Dedicated Local SEO Keywords covering Mawana, Meerut, Delhi, Ghaziabad & all 12+ Route Towns
const SEO_KEYWORDS = [
  'best transport service in Mawana',
  'Shri Mahesh Road Lines Mawana',
  'daily parcel service in Mawana Uttar Pradesh',
  'Delhi to Mawana transport and parcel service',
  'goods transport near Police Station Mawana',
  'Meerut Transport Nagar to Mawana parcel service',
  'best logistics and cargo service in Mawana 250401',
  'Kamla Market Delhi to Mawana daily parcel',
  'transport service for Hastinapur and Kila Parikshitgarh',
  'parcel service for Phalawda Behsuma and Ramraj',
  'goods transport for Miranpur and Jansath',
  'Ghaziabad Modinagar Muradnagar to Mawana transport',
  'trusted goods carrier in Mawana UP',
  'commercial parcel booking in Mawana',
  'safe and timely goods transport in Mawana',
  'GST registered transport company in Mawana',
  'best road lines in Mawana Meerut belt',
  'top rated parcel service in Mawana Uttar Pradesh',
];

const KEYWORD_PLACEMENTS = [
  'in the first half of the review (never as the very first words)',
  'somewhere naturally in the middle of the review',
  'near the end of the review',
  'wherever it blends most naturally into a sentence',
];

// Topics: id, prompt text, aur check regex — 100% matched to Shri Mahesh Road Lines Mawana
const TOPICS = {
  location: {
    id: 'location',
    text: 'the convenient Mawana office location: easy to reach behind Police Station (Moh Hiralal) in Mawana, Uttar Pradesh 250401 — super handy for local shopkeepers and businesses',
    must: /mawana|police station|hiralal|uttar pradesh|250401|location|office|booking|reach/i,
  },
  daily_parcel: {
    id: 'daily_parcel',
    text: 'dependable Daily Parcel Service: regular daily parcel booking and dispatch without unnecessary hold-ups so shop stock and urgent packages move smoothly',
    must: /daily|parcel|parcels|booking|dispatch|package|packages|regular|service/i,
  },
  delhi_ghaziabad_route: {
    id: 'delhi_ghaziabad_route',
    text: 'strong Delhi & Ghaziabad connectivity: smooth parcel and goods movement from Kamla Market (New Delhi), New Arya Nagar (Ghaziabad), Modinagar and Muradnagar straight to Mawana',
    must: /delhi|kamla market|ghaziabad|arya nagar|modinagar|muradnagar|route|connection/i,
  },
  meerut_mawana_route: {
    id: 'meerut_mawana_route',
    text: 'reliable Meerut & Mawana transport link: seamless coordination between the Transport Nagar Meerut head office and Mawana branch',
    must: /meerut|transport nagar|mawana|head office|branch|link|coordination/i,
  },
  hastinapur_kila_belt: {
    id: 'hastinapur_kila_belt',
    text: 'wide local coverage for Hastinapur, Kila Parikshitgarh (Kila P. Garh), Phalawda and Behsuma: reaches nearby towns reliably so local traders do not have to run to bigger cities',
    must: /hastinapur|kila|parikshitgarh|phalawda|behsuma|town|towns|area|local/i,
  },
  miranpur_ramraj_jansath: {
    id: 'miranpur_ramraj_jansath',
    text: 'consistent parcel coverage for Miranpur, Ramraj and Jansath: dependable daily transport connecting Mawana with Miranpur, Ramraj and Jansath markets',
    must: /miranpur|ramraj|jansath|market|route|parcel|goods/i,
  },
  commercial_cargo: {
    id: 'commercial_cargo',
    text: 'commercial goods and trader cargo support: ideal for wholesalers, retailers and hardware/cloth/general merchants sending cartons, bundles and heavy goods regularly',
    must: /goods|cargo|commercial|trader|traders|shop|shopkeeper|business|carton|bundle|stock|load/i,
  },
  safe_handling: {
    id: 'safe_handling',
    text: 'safe, damage-free goods handling: careful loading, proper bilty tracking and intact delivery without torn cartons or missing items',
    must: /safe|safety|careful|damage|intact|secure|loading|unloading|bilty|handling|condition/i,
  },
  timely_delivery: {
    id: 'timely_delivery',
    text: 'timely delivery and clear updates: parcels and goods arrive on schedule as promised with responsive phone support from the Mawana staff',
    must: /time|timely|on time|fast|quick|prompt|schedule|update|phone|call|staff|responsive/i,
  },
  gst_fair_rates: {
    id: 'gst_fair_rates',
    text: 'proper GST billing and transparent fair freight: genuine GST-registered transport service with honest, reasonable parcel charges (do not mention exact rupee amounts)',
    must: /gst|bill|billing|freight|rate|rates|charge|charges|fair|reasonable|transparent|honest|affordable/i,
  },
  repeat: {
    id: 'repeat',
    text: 'trusted regular transport partner in Mawana: our business books parcels with Shri Mahesh Road Lines every week and always recommends them',
    must: /again|regular|always|often|repeat|business|recommend|trust|trusted|dependable|years/i,
  },
};

// Frontend shri-mahesh-road-lines-mawana/app/page.js ke exact short chip labels (strict isolation + compact fit)
const CHIPS = {
  'Daily Parcel Service': {
    id: 'chip_daily_parcel',
    text: 'dependable daily parcel booking and dispatch service across Mawana and nearby towns',
    must: /daily|parcel|parcels|booking|dispatch|package|regular/i,
    forbid: /house shifting|packers and movers|passenger bus|taxi/i,
    strictRule: 'Focus strictly on their Daily Parcel Service (fast booking, daily dispatch, reliable parcel delivery). Do NOT mention passenger buses or taxis.',
    personas: [
      'a shopkeeper in Mawana who uses Shri Mahesh Road Lines daily parcel service to receive stock on time, practical and appreciative tone',
      'a trader sending urgent business parcels regularly from Mawana, crisp and satisfied tone',
    ],
    buyerLines: [
      'You booked daily parcels through Shri Mahesh Road Lines Mawana.',
      'You regularly send and receive shop parcels using their daily parcel service.',
    ],
    openers: [
      'start with using the daily parcel service at Shri Mahesh Road Lines in Mawana',
      'start with how dependable their daily parcel booking and dispatch has been for your shop',
    ],
    middleFlows: [
      'highlight the regular daily dispatch schedule, clear bilty counter process and safe arrival of parcels without delays',
    ],
    seoKeywords: [
      'daily parcel service in Mawana Uttar Pradesh',
      'Shri Mahesh Road Lines Mawana',
      'commercial parcel booking in Mawana',
      'best transport service in Mawana',
    ],
  },
  'Delhi & Ghaziabad Route': {
    id: 'chip_delhi_ghaziabad',
    text: 'smooth daily parcel and goods transport between Kamla Market (New Delhi), Ghaziabad, Modinagar, Muradnagar and Mawana',
    must: /delhi|kamla market|ghaziabad|arya nagar|modinagar|muradnagar/i,
    forbid: /passenger bus|taxi/i,
    strictRule: 'Focus strictly on the Delhi (Kamla Market), Ghaziabad (New Arya Nagar), Modinagar and Muradnagar to Mawana transport & parcel route.',
    personas: [
      'a merchant in Mawana who sources goods from Kamla Market New Delhi and Ghaziabad via Shri Mahesh Road Lines, relieved and pleased with the smooth transit',
      'a wholesaler shipping parcels from Modinagar / Muradnagar and Delhi to Mawana, straightforward and trusting tone',
    ],
    buyerLines: [
      'You booked goods from Kamla Market New Delhi to Mawana through them.',
      'You regularly transport parcels on the Delhi, Ghaziabad, Modinagar and Muradnagar route.',
    ],
    openers: [
      'start with transporting goods from Delhi Kamla Market or Ghaziabad to Mawana',
      'start with how smooth their daily parcel connection is across Delhi, Modinagar, Muradnagar and Mawana',
    ],
    middleFlows: [
      'mention how smoothly parcels booked at Kamla Market Delhi or Ghaziabad reach Mawana on time in clean condition',
    ],
    seoKeywords: [
      'Delhi to Mawana transport and parcel service',
      'Kamla Market Delhi to Mawana daily parcel',
      'Ghaziabad Modinagar Muradnagar to Mawana transport',
      'Shri Mahesh Road Lines Mawana',
    ],
  },
  'Meerut & Mawana Route': {
    id: 'chip_meerut_mawana',
    text: 'fast goods and parcel movement between Meerut (Transport Nagar H.O.) and Mawana',
    must: /meerut|transport nagar|mawana/i,
    forbid: /passenger bus|taxi/i,
    strictRule: 'Focus strictly on the Meerut (Transport Nagar) and Mawana goods & parcel route.',
    personas: [
      'a trader in Mawana who moves commercial goods regularly from Transport Nagar Meerut, crisp and appreciative tone',
      'a local business owner in Mawana praising the quick coordination between Meerut Transport Nagar and Mawana office',
    ],
    buyerLines: [
      'You moved commercial goods from Transport Nagar Meerut to Mawana.',
      'You regularly book parcels between Meerut and Mawana with them.',
    ],
    openers: [
      'start with transporting goods between Meerut Transport Nagar and Mawana',
      'start with how reliable the Meerut–Mawana daily parcel link is at Shri Mahesh Road Lines',
    ],
    middleFlows: [
      'highlight the quick coordination between their Transport Nagar Meerut head office and the Mawana branch behind Police Station',
    ],
    seoKeywords: [
      'Meerut Transport Nagar to Mawana parcel service',
      'best road lines in Mawana Meerut belt',
      'Shri Mahesh Road Lines Mawana',
      'best transport service in Mawana',
    ],
  },
  'Hastinapur & Kila Parikshitgarh': {
    id: 'chip_hastinapur_kila',
    text: 'daily parcel and goods coverage for Hastinapur, Kila Parikshitgarh (Kila P. Garh), Phalawda and Behsuma',
    must: /hastinapur|kila|parikshitgarh|phalawda|behsuma/i,
    forbid: /passenger bus|taxi/i,
    strictRule: 'Focus strictly on their parcel and goods coverage for Hastinapur, Kila Parikshitgarh (Kila P. Garh), Phalawda and Behsuma.',
    personas: [
      'a shopkeeper from Hastinapur / Kila Parikshitgarh area who relies on Shri Mahesh Road Lines for daily parcels from Delhi and Meerut, grateful and clear tone',
      'a local trader in Phalawda / Behsuma happy to get direct daily parcel connectivity through Mawana',
    ],
    buyerLines: [
      'You booked parcels for Hastinapur and Kila Parikshitgarh through them.',
      'You receive regular goods for Phalawda and Behsuma via their daily service.',
    ],
    openers: [
      'start with using Shri Mahesh Road Lines for parcels to Hastinapur and Kila Parikshitgarh',
      'start with how convenient their daily parcel coverage is for Phalawda, Behsuma and Hastinapur traders',
    ],
    middleFlows: [
      'mention how helpful it is that goods from Delhi and Meerut reach Hastinapur, Kila Parikshitgarh, Phalawda and Behsuma smoothly without hassle',
    ],
    seoKeywords: [
      'transport service for Hastinapur and Kila Parikshitgarh',
      'parcel service for Phalawda Behsuma and Ramraj',
      'Shri Mahesh Road Lines Mawana',
    ],
  },
  'Miranpur, Ramraj & Jansath': {
    id: 'chip_miranpur_ramraj_jansath',
    text: 'reliable daily parcel and goods service connecting Miranpur, Ramraj and Jansath',
    must: /miranpur|ramraj|jansath/i,
    forbid: /passenger bus|taxi/i,
    strictRule: 'Focus strictly on their daily parcel and goods service for Miranpur, Ramraj and Jansath.',
    personas: [
      'a trader in Miranpur / Jansath who receives goods booked via Shri Mahesh Road Lines Mawana, straightforward and appreciative tone',
      'a shopkeeper in Ramraj happy with the punctual parcel delivery from Delhi and Meerut',
    ],
    buyerLines: [
      'You booked parcels for Miranpur, Ramraj and Jansath through them.',
    ],
    openers: [
      'start with sending or receiving parcels on the Miranpur, Ramraj and Jansath route',
      'start with how dependable their daily parcel connectivity is for Miranpur, Ramraj and Jansath',
    ],
    middleFlows: [
      'highlight the timely transit and safe delivery of parcels across Miranpur, Ramraj and Jansath',
    ],
    seoKeywords: [
      'goods transport for Miranpur and Jansath',
      'parcel service for Phalawda Behsuma and Ramraj',
      'Shri Mahesh Road Lines Mawana',
    ],
  },
  'Goods & Commercial Cargo': {
    id: 'chip_commercial_cargo',
    text: 'commercial goods transportation, shop stock cartons and bulk trader cargo',
    must: /goods|cargo|commercial|trader|shop|shopkeeper|business|carton|stock|load/i,
    forbid: /passenger bus|taxi/i,
    strictRule: 'Focus strictly on commercial goods transportation, trader cargo and shop stock consignments.',
    personas: [
      'a wholesale merchant in Mawana who transports commercial cartons and shop stock regularly with Shri Mahesh Road Lines, professional and satisfied tone',
    ],
    buyerLines: [
      'You transported commercial cartons and shop inventory through Shri Mahesh Road Lines.',
    ],
    openers: [
      'start with booking commercial goods and shop stock through Shri Mahesh Road Lines Mawana',
      'start with how smoothly they handle regular trader cargo and business consignments',
    ],
    middleFlows: [
      'mention how dependable their commercial cargo handling and multi-city network are for wholesale and retail businesses',
    ],
    seoKeywords: [
      'best logistics and cargo service in Mawana 250401',
      'trusted goods carrier in Mawana UP',
      'Shri Mahesh Road Lines Mawana',
    ],
  },
  'Safe & Damage-Free Handling': {
    id: 'chip_safe_handling',
    text: 'careful loading, secure transit and damage-free delivery of goods and parcels',
    must: /safe|safety|careful|damage|intact|secure|loading|bilty|handling|condition/i,
  },
  'Timely Daily Delivery': {
    id: 'chip_timely_delivery',
    text: 'punctual daily transit, on-time delivery and responsive phone support',
    must: /time|timely|on time|fast|quick|prompt|schedule|phone|staff|responsive/i,
  },
  'GST Billing & Fair Rates': {
    id: 'chip_gst_rates',
    text: 'genuine GST-registered billing and transparent, reasonable freight charges',
    must: /gst|bill|billing|freight|rate|rates|charge|charges|fair|reasonable|transparent|honest/i,
  },
  'Mawana Police Station Rd': {
    id: 'chip_location',
    text: 'accessible office behind Police Station (Moh Hiralal) in Mawana, Uttar Pradesh 250401',
    must: /mawana|police station|hiralal|uttar pradesh|250401|location|office/i,
  },
};

const ALL_TOPICS = [
  'location', 'daily_parcel', 'delhi_ghaziabad_route', 'meerut_mawana_route',
  'hastinapur_kila_belt', 'miranpur_ramraj_jansath', 'commercial_cargo',
  'safe_handling', 'timely_delivery', 'gst_fair_rates', 'repeat',
];

// Neutral supporting topics safe to pair with ANY route/service chip
const SUPPORTING_TOPICS = [
  'location', 'safe_handling', 'timely_delivery', 'gst_fair_rates', 'repeat',
];

// Socio-Economic Class Matrix (Mawana, Meerut, Delhi, Ghaziabad & regional UP traders/shopkeepers)
const PERSONAS = [
  { id: 'mawana_shopkeeper', cls: 'middle', text: 'a shopkeeper in Mawana who receives parcels from Kamla Market Delhi and Transport Nagar Meerut every week, practical and appreciative tone' },
  { id: 'wholesale_trader', cls: 'upper', text: 'a wholesale trader in Uttar Pradesh who values GST-billed commercial cargo, safe handling and on-time daily dispatch, crisp and professional tone' },
  { id: 'local_mawana', cls: 'mass', text: 'a local businessman from Mawana UP, speaks plain and natural, short sentences, a little loose grammar is fine' },
  { id: 'regional_merchant', cls: 'middle', text: 'a merchant from Hastinapur / Kila Parikshitgarh / Miranpur belt who relies on Shri Mahesh Road Lines for daily parcel connectivity, warm and grateful tone' },
  { id: 'blunt', cls: 'mass', text: 'a straightforward no-nonsense client, few words, says only what mattered about safe delivery and fair freight' },
  { id: 'regular_client', cls: 'middle', text: 'a regular business client who has trusted Shri Mahesh Road Lines Mawana for years because parcels never go missing or get delayed' },
];

const WRITING_STYLES = [
  'neat spelling and proper grammar',
  'casual WhatsApp-style typing, relaxed',
  'all small letters, casual typing, no capital letters',
  'simple and direct everyday typing',
];

const HINGLISH_LEVELS = [
  'mostly Hindi words, only a few English words like daily parcel, transport, goods, bilty, GST bill, Delhi, Meerut, Mawana, safe, time par',
  'half Hindi, half English words',
  'Hindi grammar but many common English words mixed in',
];

const OPENERS = [
  'start with booking a daily parcel or commercial goods through Shri Mahesh Road Lines Mawana',
  'start with transporting goods from Kamla Market Delhi, Ghaziabad or Transport Nagar Meerut to Mawana',
  'start with visiting their office behind Police Station (Moh Hiralal) in Mawana',
  'start with how safely and on time your parcels arrived without any damage',
  'start with their wide daily parcel coverage across Hastinapur, Kila Parikshitgarh, Phalawda, Behsuma, Ramraj, Miranpur and Jansath',
  'start in the middle of a thought, casually',
  'start with your plain verdict in your own words',
];

const MIDDLE_FLOWS = [
  'mention how smoothly daily parcels move between Delhi (Kamla Market), Ghaziabad, Modinagar, Muradnagar, Meerut (Transport Nagar) and Mawana',
  'highlight their dependable parcel reach to nearby towns like Hastinapur, Kila Parikshitgarh, Phalawda, Behsuma, Ramraj, Miranpur and Jansath',
  'describe the careful loading, intact damage-free condition of cartons and clear bilty updates from the Mawana staff',
  'talk about proper GST billing, reasonable freight charges and quick counter service behind Police Station in Mawana',
];

const ENDINGS = [
  'end with a small heartfelt thanks to the Shri Mahesh Road Lines team',
  'end by saying you would recommend Shri Mahesh Road Lines to traders and shopkeepers in Mawana',
  'end by saying your business will continue booking parcels with them regularly',
  'end with a short plain remark about reliable and tension-free transport',
  'end with one line about them being a trusted goods carrier in Mawana UP',
  'just stop naturally after your last point, no wrap-up line',
];

const BUYER_LINES = [
  'You booked commercial parcels from Kamla Market New Delhi to Mawana.',
  'You sent goods between Transport Nagar Meerut and Mawana via their daily service.',
  'You used their daily parcel service for Hastinapur / Kila Parikshitgarh.',
  'You booked trader cartons for Miranpur / Ramraj / Jansath through Mawana office.',
  'You visited their office behind Police Station Mawana for GST-billed goods booking.',
];

// 3 length-varied tone samples per language (short, medium, long feel ke liye)
const EXAMPLES = {
  ENGLISH: [
    'Reliable daily parcel service and safe goods handling at Shri Mahesh Road Lines Mawana.',
    'Booked commercial cartons from Kamla Market Delhi to Mawana through Shri Mahesh Road Lines, parcels arrived right on time in intact condition with proper GST billing.',
    'We regularly use Shri Mahesh Road Lines behind Police Station in Mawana for our shop parcels coming from Transport Nagar Meerut, Ghaziabad and New Delhi. Their daily parcel service also covers Hastinapur, Kila Parikshitgarh, Miranpur and Jansath smoothly. Loading is handled carefully so cartons never get damaged, freight rates are fair, and the Mawana office staff gives clear updates on phone.',
  ],
  HINGLISH: [
    'mawana me daily parcel service aur safe delivery dono ekdum bharosemand hain.',
    'kamla market delhi aur transport nagar meerut se mawana ke liye parcels book kiye the, bilkul time par aur bina kisi damage ke maal pahunch gaya.',
    'mawana me police station ke peeche Shri Mahesh Road Lines se humari dukaan ka maal regular aata hai aur service kaafi badhiya hai. Delhi, Ghaziabad, Modinagar, Meerut se lekar Hastinapur, Kila Parikshitgarh, Miranpur aur Jansath tak inki daily parcel service chalti hai. Proper GST bill milta hai, freight charges bhi sahi hain aur staff phone par clear update deta hai.',
  ],
};

/* =====================================================================
   ENGINE  (Master Length Rotation + Single-Keyword Selection + Strict Alignment)
   ===================================================================== */
const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
const chance = (p) => Math.random() < p;
const shuffle = (arr) => [...arr].sort(() => Math.random() - 0.5);
const countWords = (t) => t.trim().split(/\s+/).filter(Boolean).length;

function pickWeighted(items) {
  const total = items.reduce((s, i) => s + i.w, 0);
  let r = Math.random() * total;
  for (const i of items) {
    if ((r -= i.w) <= 0) return i;
  }
  return items[0];
}

function pickModel(recentModels) {
  const flat = [];
  for (const sr of MODEL_SERIES) {
    const total = sr.variants.reduce((a, v) => a + v[1], 0);
    for (const [name, vw] of sr.variants) {
      if (recentModels.includes(name)) continue;
      flat.push({ name, series: sr.n, w: sr.w * (vw / total) });
    }
  }
  return pickWeighted(flat.length ? flat : [{ name: MODEL_SERIES[0].variants[0][0], series: MODEL_SERIES[0].n, w: 1 }]);
}

/* ---- Master Dynamic Length System (1 to 8 Lines · Forced Tier Rotation) ---- */
const LENGTHS = [
  {
    w: 11,
    lines: 1,
    bucket: 'short',
    min: 9,
    max: 15,
    rule: 'STRICTLY ONE short line (1 crisp sentence, 10 to 15 words total). Be super brief and direct.',
  },
  {
    w: 20,
    lines: 2,
    bucket: 'short',
    min: 16,
    max: 24,
    rule: 'STRICTLY TWO short lines (1 to 2 crisp sentences, 17 to 23 words total). Keep it short and punchy.',
  },
  {
    w: 15,
    lines: 3,
    bucket: 'medium',
    min: 26,
    max: 35,
    rule: 'THREE lines (2 natural sentences, 27 to 34 words total).',
  },
  {
    w: 16,
    lines: 4,
    bucket: 'medium',
    min: 37,
    max: 47,
    rule: 'FOUR lines (3 sentences, 38 to 46 words total).',
  },
  {
    w: 11,
    lines: 5,
    bucket: 'medium',
    min: 49,
    max: 60,
    rule: 'FIVE lines (3 to 4 sentences, 50 to 59 words total).',
  },
  {
    w: 12,
    lines: 6,
    bucket: 'long',
    min: 62,
    max: 74,
    rule: 'SIX detailed lines (4 sentences, 63 to 73 words total). Share concrete details about the parcel route, safe handling, transit timing and Mawana office support.',
  },
  {
    w: 9,
    lines: 7,
    bucket: 'long',
    min: 75,
    max: 88,
    rule: 'SEVEN detailed lines (4 to 5 sentences, 76 to 87 words total). Tell the full logistics experience from booking parcels in Delhi/Meerut/Mawana to timely arrival, GST billing and staff coordination.',
  },
  {
    w: 6,
    lines: 8,
    bucket: 'long',
    min: 89,
    max: 105,
    rule: 'EIGHT rich lines (5 to 6 sentences, 90 to 103 words total). Write a thorough heartfelt business review covering the route network, daily parcel reliability, damage-free loading, GST billing, fair freight and overall trust in Mawana.',
  },
];

const SERVER_LENGTHS = [];

function chooseLength(recent, minLines = 1) {
  const history = recent.length ? recent : SERVER_LENGTHS;
  const lastEntries = history.filter((r) => r && r.lines).slice(-3);
  const lastLines = lastEntries.map((r) => r.lines);
  const lastBucket = lastEntries.length
    ? lastEntries[lastEntries.length - 1].bucket ||
      (lastEntries[lastEntries.length - 1].lines <= 2
        ? 'short'
        : lastEntries[lastEntries.length - 1].lines <= 5
          ? 'medium'
          : 'long')
    : null;
  const recentBuckets = lastEntries.slice(-2).map(
    (r) => r.bucket || (r.lines <= 2 ? 'short' : r.lines <= 5 ? 'medium' : 'long')
  );

  let pool = LENGTHS.filter((x) => x.lines >= minLines);

  if (lastBucket) {
    const diffBucket = pool.filter((x) => x.bucket !== lastBucket);
    if (diffBucket.length) pool = diffBucket;
  }

  if (recentBuckets.length === 2 && recentBuckets[0] !== recentBuckets[1]) {
    const thirdBucket = pool.filter((x) => !recentBuckets.includes(x.bucket));
    if (thirdBucket.length && chance(0.82)) {
      pool = thirdBucket;
    }
  }

  const freshLines = pool.filter((x) => !lastLines.includes(x.lines));
  if (freshLines.length) pool = freshLines;

  return pickWeighted(pool);
}

function choosePersona(recent) {
  const lastVoices = recent.map((r) => r.voice).filter(Boolean).slice(-12);
  const lastClass = recent.map((r) => r.cls).filter(Boolean).slice(-2);

  let pool = PERSONAS.filter((v) => !lastVoices.includes(v.id));
  if (lastClass.length === 2 && lastClass[0] === lastClass[1]) {
    const diffClass = pool.filter((v) => v.cls !== lastClass[1]);
    if (diffClass.length) pool = diffClass;
  }
  return pick(pool.length ? pool : PERSONAS);
}

function chooseTopic(recent) {
  const last = recent.map((r) => r.topic).filter(Boolean).slice(-12);
  const pool = ALL_TOPICS.filter((t) => !last.includes(t));
  return TOPICS[pick(pool.length ? pool : ALL_TOPICS)];
}

// Single-keyword selection only: sirf chuna hua 1 keyword hi process hoga
function chosenChips(body) {
  const labels = Array.isArray(body.selectedChips) ? body.selectedChips : [];
  const valid = labels.filter((l) => typeof l === 'string' && CHIPS[l]).slice(0, 1);
  return valid.map((l) => ({ label: l, ...CHIPS[l] }));
}

function chooseFrom(list, key, recent, n = 8) {
  const last = recent.map((r) => r[key]).filter((v) => v !== undefined && v !== null).slice(-n);
  const pool = list.filter((x) => !last.includes(x));
  return pick(pool.length ? pool : list);
}

const SERVER_KWS = [];

function chooseKeyword(recent, allowedList = SEO_KEYWORDS) {
  let used = recent.map((r) => r.seo).filter(Boolean).slice(-15);
  if (!used.length) used = SERVER_KWS.slice(-15);
  const pool = allowedList.filter((k) => !used.includes(k));
  return pick(pool.length ? pool : allowedList);
}

const BANNED_OPENINGS = [
  'Great', 'Best', 'Amazing', 'Excellent', 'Highly recommend', 'Bhai', 'Superb', 'Awesome', 'The staff here',
  'Outstanding', 'Fantastic', 'Wonderful', 'Perfect', 'Must visit', 'Trust me',
];

const AI_PHRASES = /seamless|hassle[- ]free|top[- ]notch|look no further|go-to|game[- ]changer|one[- ]stop|unparalleled|exceptional|impeccable|commendable|must[- ]visit|highly recommended|hands down|truly|delighted|kudos|—|–/i;

const DANGLING = new Set([
  'to', 'aur', 'ki', 'ke', 'ka', 'se', 'me', 'mein', 'par', 'pe', 'ko', 'toh',
  'and', 'but', 'the', 'a', 'an', 'of', 'in', 'on', 'for', 'with', 'at', 'that',
  'so', 'if', 'or', 'because', 'jo', 'jab', 'agar', 'lekin', 'ya', 'jaise', 'kyunki',
]);

const HINDI_WORDS = new Set([
  'hai', 'hain', 'nahi', 'nahin', 'bahut', 'bohot', 'bhot', 'mera', 'meri', 'mere', 'mujhe', 'hume',
  'aur', 'ki', 'ke', 'ka', 'ko', 'se', 'par', 'pe', 'tha', 'thi', 'kiya', 'mila', 'mil', 'gaya', 'gayi',
  'liya', 'wala', 'wale', 'jo', 'kaafi', 'accha', 'acha', 'achha', 'sach', 'yahan', 'yaha', 'kar', 'karke', 'raha',
  'rahe', 'rahi', 'laga', 'lagi', 'bilkul', 'ekdum', 'sab', 'kuch', 'koi', 'phir', 'fir', 'bhi', 'toh', 'lekin',
  'isliye', 'abhi', 'dekh', 'dekha', 'diya', 'dikhaya', 'samjhaya', 'sahi', 'maal', 'dukaan', 'aap', 'aapne',
  'paise', 'kam', 'jyada', 'zyada', 'badhiya', 'mast', 'yaar', 'mein', 'yeh', 'ye', 'woh', 'wo', 'ne', 'hu', 'hun', 'tak', 'wahan', 'sabse',
]);

const KW_STOP_WORDS = new Set([
  'shri', 'mahesh', 'road', 'lines', 'mawana', 'uttar', 'pradesh', 'transport',
  'service', 'parcel', 'goods', 'logistics', 'best', 'near', 'in', 'and', 'for',
]);

/* ------------------ Memory & 120-Review Anti-Repetition ------------------ */
const HISTORY = [];
const HITS = new Map();

const openingOf = (text) => text.toLowerCase().replace(/[^a-z0-9\s]/g, '').split(/\s+/).filter(Boolean).slice(0, 3).join(' ');
const wordSet = (t) =>
  new Set(
    t
      .toLowerCase()
      .replace(/[^a-z0-9\s]/g, ' ')
      .split(/\s+/)
      .filter((w) => w.length > 2 && !KW_STOP_WORDS.has(w))
  );

function tooSimilar(text, recentOpenings) {
  const open = openingOf(text);
  if (recentOpenings.includes(open)) return true;
  const ws = wordSet(text);
  for (const h of HISTORY) {
    if (h.open === open) return true;
    if (ws.size < 7 || h.ws.size < 7) continue;
    let inter = 0;
    for (const w of ws) if (h.ws.has(w)) inter++;
    const union = ws.size + h.ws.size - inter || 1;
    if (inter / union > 0.36) return true;
  }
  return false;
}

function remember(text) {
  HISTORY.push({ open: openingOf(text), ws: wordSet(text) });
  while (HISTORY.length > HISTORY_SIZE) HISTORY.shift();
}

function rateLimited(request) {
  const ip = (request.headers.get('x-forwarded-for') || 'unknown').split(',')[0].trim();
  const now = Date.now();
  const arr = (HITS.get(ip) || []).filter((t) => now - t < 5 * 60 * 1000);
  arr.push(now);
  HITS.set(ip, arr);
  if (HITS.size > 2000) {
    for (const [k, v] of HITS) if (!v.some((t) => now - t < 5 * 60 * 1000)) HITS.delete(k);
  }
  return arr.length > 35;
}

/* ------------------ Auto-Repair & Cleaning Pipeline ------------------ */
function scrubRobotic(text) {
  const startedUpper = /^[A-Z]/.test(text);
  let t = text
    .replace(/\s*[—–]\s*/g, ', ')
    .replace(/\btruly\s+/gi, '')
    .replace(/\bseamless(ly)?\b/gi, (m, ly) => (ly ? 'smoothly' : 'smooth'))
    .replace(/\bhassle[- ]free\b/gi, 'easy')
    .replace(/\btop[- ]notch\b/gi, 'very good')
    .replace(/\bexceptional(ly)?\b/gi, (m, ly) => (ly ? 'very' : 'very good'))
    .replace(/\bimpeccabl(e|y)\b/gi, (m, e) => (e === 'y' ? 'very well' : 'very good'))
    .replace(/\bcommendable\b/gi, 'good')
    .replace(/\bunparalleled\b/gi, 'very good')
    .replace(/\bgo-to\b/gi, 'favourite')
    .replace(/\bgame[- ]changer\b/gi, 'big plus')
    .replace(/\bone[- ]stop\b/gi, 'complete')
    .replace(/\bmust[- ]visit\b/gi, 'worth visiting')
    .replace(/\bhighly recommended\b/gi, 'recommended')
    .replace(/\bhands down,?\s*/gi, '')
    .replace(/\bdelighted\b/gi, 'happy')
    .replace(/\bkudos( to)?\b/gi, (m, to) => (to ? 'thanks to' : 'thanks'));
  t = t.replace(/\s{2,}/g, ' ').replace(/\s+([.,])/g, '$1').trim();
  if (startedUpper && /^[a-z]/.test(t)) t = t[0].toUpperCase() + t.slice(1);
  return t;
}

function cleanReview(text, useFullStop) {
  let t = text
    .replace(/[*#]/g, '')
    .replace(/^["'`\s]+|["'`\s]+$/g, '')
    .replace(/\s*\n+\s*/g, ' ')
    .replace(/[—–]/g, ', ');

  if (useFullStop) {
    t = t
      .replace(/!+/g, '.')
      .replace(/\.{2,}|…/g, '.')
      .replace(/\s+([.,])/g, '$1')
      .replace(/\.(?=[A-Za-z])/g, '. ')
      .replace(/\.\s*\./g, '.')
      .replace(/,\s*\./g, '.');
  } else {
    t = t
      .replace(/!+/g, ',')
      .replace(/\.{2,}|…/g, ' ')
      .replace(/\.\s+/g, ', ')
      .replace(/\.+$/g, '');
  }

  return t
    .replace(/,\s*,/g, ',')
    .replace(/\s{2,}/g, ' ')
    .trim();
}

function fixCutOff(text) {
  let parts = text.trim().replace(/[,\-\s]+$/g, '').split(/\s+/);
  while (parts.length > 5) {
    const last = parts[parts.length - 1].toLowerCase().replace(/[^a-z]/g, '');
    if (!DANGLING.has(last)) break;
    parts.pop();
    parts = parts.join(' ').replace(/[,\-\s]+$/g, '').split(/\s+/);
  }
  return parts.join(' ');
}

function trimToLimit(text, maxWords, stillOk) {
  const m = text.match(/^([\s\S]*?)([\s\uFE0F\u200D\p{Extended_Pictographic}]*)$/u);
  const core = m ? m[1].trim() : text;
  const tail = m ? m[2].trim() : '';
  const sentences = core.split(/(?<=[.,])\s+/).filter(Boolean);

  while (countWords(sentences.join(' ')) > maxWords && sentences.length > 2) {
    let removed = false;
    for (let i = sentences.length - 1; i >= 1; i--) {
      const test = sentences.filter((_, j) => j !== i).join(' ');
      if (!stillOk(test)) continue;
      sentences.splice(i, 1);
      removed = true;
      break;
    }
    if (!removed) break;
  }
  const out = sentences.join(' ');
  return tail ? `${out} ${tail}` : out;
}

function finalizeReview(text, useFullStop) {
  const m = text.match(/^([\s\S]*?)([\s\p{Extended_Pictographic}\uFE0F\u200D]*)$/u);
  let core = (m ? m[1] : text).replace(/[,;:\-\s]+$/g, '').trim();
  const tail = (m ? m[2] : '').replace(/\s+/g, '');

  if (useFullStop) {
    if (!/\.$/.test(core)) core += '.';
  } else {
    core = core.replace(/\.+$/g, '').trim();
  }
  return tail ? `${core} ${tail}` : core;
}

function looksCutOff(text) {
  const last = text.split(/\s+/).pop().toLowerCase().replace(/[^a-z]/g, '');
  return DANGLING.has(last) || /[,\-]$/.test(text.trim());
}

function hindiCount(text) {
  return text.toLowerCase().replace(/[^a-z\s]/g, ' ').split(/\s+/).filter((w) => HINDI_WORDS.has(w)).length;
}

function languageOk(text, language, words) {
  const h = hindiCount(text);
  if (language === 'HINGLISH') return h >= Math.max(2, Math.floor(words * 0.18));
  return h <= 2;
}

function startsBanned(text) {
  const t = text.trim().toLowerCase();
  return BANNED_OPENINGS.some((b) => t.startsWith(b.toLowerCase()));
}

/* ------------------ Compressed Prompt Builder (Length-Aware + Strict Alignment) ------------------ */
function buildPrompt(body, recent) {
  const language = body.language === 'HINGLISH' ? 'HINGLISH' : 'ENGLISH';
  const businessName = String(body.businessName || 'Shri Mahesh Road Lines Mawana').slice(0, 120);
  const category = String(body.category || 'GOODS TRANSPORTATION & DAILY PARCEL SERVICE IN MAWANA, UP').slice(0, 200);
  const description = String(
    body.description ||
      'GST-registered goods transportation and daily parcel service (GST ID: 09ABPPR3716C1ZI) located behind Police Station (Moh Hiralal), Mawana, Uttar Pradesh 250401, with Head Office at B-203 Transport Nagar Meerut and Branch Offices at 248 Kamla Market New Delhi and New Arya Nagar Ghaziabad, offering daily parcel connectivity across Delhi, Modinagar, Muradnagar, Meerut, Mawana, Kila Parikshitgarh, Phalawda, Behsuma, Ramraj, Miranpur, Jansath and Hastinapur.'
  ).slice(0, 600);
  const city = String(body.city || 'Mawana, Uttar Pradesh').slice(0, 120);

  const recentModels = recent.map((r) => r.model).filter(Boolean).slice(-6);
  const chips = chosenChips(body);
  const activeChip = chips[0] || null;
  const isRouteChip = Boolean(activeChip && activeChip.strictRule);

  const length = chooseLength(recent, 1);
  const isShort = length.bucket === 'short';
  const isLong = length.bucket === 'long';

  const picked = !isRouteChip && !isShort && chance(0.58) ? pickModel(recentModels) : null;
  const model = picked ? picked.name : null;

  const persona = isRouteChip
    ? { id: `chip_${activeChip.id}`, cls: 'middle', text: pick(activeChip.personas) }
    : choosePersona(recent);

  const primaryTopic = activeChip
    ? { id: activeChip.id, text: activeChip.text, must: activeChip.must, forbid: activeChip.forbid || null }
    : chooseTopic(recent);
  const extraChips = [];

  let bonusTopic = null;
  let secondBonusTopic = null;
  if (length.lines >= 4 && (isLong || chance(0.65))) {
    const bonusPool = isRouteChip ? SUPPORTING_TOPICS : ALL_TOPICS;
    const recentTopics = recent.map((r) => r.topic).filter(Boolean).slice(-12);
    const freshPool = bonusPool.filter((t) => t !== primaryTopic.id && !recentTopics.includes(t));
    const candidateKey = pick(freshPool.length ? freshPool : bonusPool.filter((t) => t !== primaryTopic.id));
    if (candidateKey && TOPICS[candidateKey]) bonusTopic = TOPICS[candidateKey];

    if (isLong) {
      const secondPool = SUPPORTING_TOPICS.filter(
        (t) => t !== primaryTopic.id && (!bonusTopic || t !== bonusTopic.id)
      );
      const secondKey = pick(secondPool);
      if (secondKey && TOPICS[secondKey]) secondBonusTopic = TOPICS[secondKey];
    }
  }

  const opener = isRouteChip
    ? pick(activeChip.openers)
    : chooseFrom(OPENERS, 'opener', recent, 9);
  const middleFlow = isRouteChip
    ? pick(activeChip.middleFlows)
    : chooseFrom(MIDDLE_FLOWS, 'mid', recent, 5);
  const ending = chooseFrom(ENDINGS, 'ending', recent, 5);

  const hasSpellingSlip = chance(0.10);
  const style = hasSpellingSlip
    ? 'casual WhatsApp typing with 1 or 2 natural human spelling slips (like real traders typing fast on phone)'
    : pick(WRITING_STYLES);
  const useFullStop = chance(0.80);
  const hinglishLevel = pick(HINGLISH_LEVELS);
  const buyerLine = isShort
    ? ''
    : isRouteChip
      ? pick(activeChip.buyerLines) + ' '
      : length.lines >= 3 && chance(0.5)
        ? pick(BUYER_LINES) + ' '
        : '';

  const mentionName = length.lines >= 3 && chance(0.45);
  const mentionStaff = false;
  const useEmoji = chance(0.08);

  const includeSeo = length.lines >= 2;
  const seo = chooseKeyword(recent, isRouteChip ? activeChip.seoKeywords : SEO_KEYWORDS);
  const kwPlacement = pick(KEYWORD_PLACEMENTS);

  const languageBlock =
    language === 'HINGLISH'
      ? `LANGUAGE: HINGLISH = Hindi sentences typed in Roman/English letters like a Western UP / Mawana / Meerut trader on WhatsApp. Level: ${hinglishLevel}. Hindi grammar (hai, tha, kiya, mila, nahi, bahut, aur, ke liye). Transport/route/SEO words can stay in English. Never write a full English sentence. No Devanagari.`
      : `LANGUAGE: Simple natural Indian English. Do not use Hindi words.`;

  const examples = shuffle(EXAMPLES[language]).map((e) => `- ${e}`).join('\n');

  const punctuationRule = useFullStop
    ? `- FULL STOPS: End every sentence with a full stop (.) and end the review with a full stop (.). No exclamation marks or dashes.`
    : `- NO FULL STOPS: Do NOT use a full stop (.) anywhere. Use commas, "aur"/"and", or natural flow.`;

  const prompt = `${languageBlock}

You are ${persona.text}. ${buyerLine}You used this ${SHOP_WORD} for ${isRouteChip ? activeChip.text : PRODUCT_WORD} and are writing a Google Maps review.
Business: ${businessName} (${city}) | ${category}
About: ${description}

Tone samples (feel only, never copy words/structure):
${examples}

THIS REVIEW:
- TARGET LENGTH (CRITICAL — DO NOT IGNORE): ${length.rule} You MUST stay strictly within ${length.min} to ${length.max} words.
- Main topic: ${primaryTopic.text}.
${isRouteChip ? `- STRICT SERVICE BOUNDARY: ${activeChip.strictRule}` : ''}
${bonusTopic ? `- Also weave in a natural mention of ${bonusTopic.text}.` : '- Keep it focused strictly on the main topic.'}
${secondBonusTopic ? `- Since this is a longer review, also naturally touch on ${secondBonusTopic.text}.` : ''}
- Style: ${style}.
- Opening: ${opener}.
${length.lines >= 4 ? `- Middle flow: ${middleFlow}.` : ''}
${length.lines >= 3 ? `- Ending: ${ending}.` : '- Stop immediately after the short point — no extra wrap-up sentence.'}
${includeSeo ? `- SEO KEYWORD (MANDATORY): Naturally include the phrase "${seo}" ${kwPlacement}.` : '- Keep it ultra-brief; no need to force a long keyword phrase.'}
${mentionName ? `- Mention "Shri Mahesh Road Lines" once naturally.` : '- Do not repeat the full company name.'}
${model ? `- You may mention ${model}.` : ''}
${mentionStaff ? `- Mention "${OWNER_NAME}" once naturally.` : '- Do not name any person.'}
${useEmoji ? '- One emoji at the very end is allowed.' : '- No emojis.'}

RULES:
- ONE single paragraph. No line breaks, bullets, or title.
${punctuationRule}
- Never start with: ${BANNED_OPENINGS.join(', ')}.
- Sound like a real human trader or customer praising from the heart, not an ad. No hashtags, slogans, keyword stuffing, or heavy marketing words.
- TRANSPORT ACCURACY: Shri Mahesh Road Lines is a goods transportation, commercial cargo and daily parcel service (NOT a passenger bus or taxi service). Only reference their verified hubs and routes (Mawana, Meerut Transport Nagar, New Delhi Kamla Market, Ghaziabad New Arya Nagar, Modinagar, Muradnagar, Kila Parikshitgarh, Phalawda, Behsuma, Ramraj, Miranpur, Jansath, Hastinapur).
- No fake facts: no other transport company names, no exact rupee freight amounts, no fake discount percentages.
- Complete thought only. Output ONLY the review text.`;

  return { prompt, length, persona, topic: primaryTopic, extraChips, opener, middleFlow, ending, seo, model, language, useFullStop };
}

async function callGemini(apiKey, payload, signal) {
  const res = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent?key=${apiKey}`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
      signal,
    }
  );
  const data = await res.json();
  return { res, data };
}

/* ------------------ Single-Shot Attempt + Auto-Repair ------------------ */
async function attempt(apiKey, body, recent, signal, strict = true) {
  const built = buildPrompt(body, recent);
  const { prompt, length, persona, topic, extraChips, opener, middleFlow, ending, seo, model, language, useFullStop } = built;

  const payload = {
    contents: [{ role: 'user', parts: [{ text: `Write the review for ${body.businessName || 'Shri Mahesh Road Lines Mawana'} now.` }] }],
    systemInstruction: { parts: [{ text: prompt }] },
    generationConfig: {
      temperature: 1.0,
      topP: 0.95,
      maxOutputTokens: MAX_OUTPUT_TOKENS,
    },
  };

  try {
    const { res, data } = await callGemini(apiKey, payload, signal);
    if (!res.ok) return { ok: false, error: data?.error?.message || 'Gemini API request failed.' };

    const candidate = data.candidates?.[0];
    const parts = candidate?.content?.parts || [];
    const raw = parts.filter((p) => !p.thought).map((p) => p.text || '').join('');
    const usage = data.usageMetadata;

    if (!raw.trim()) return { ok: false, error: 'Empty response from Gemini.' };
    if (candidate?.finishReason === 'MAX_TOKENS') return { ok: false, error: 'Response was cut off.' };

    let review = scrubRobotic(raw);
    review = fixCutOff(cleanReview(review, useFullStop));
    if (looksCutOff(review)) return { ok: false, error: 'Review ended mid-sentence.' };

    const stillOk = (t) => topic.must.test(t) && extraChips.every((c) => c.must.test(t));

    let words = countWords(review);
    if (words > length.max + 4) {
      review = trimToLimit(review, length.max + 2, stillOk);
      words = countWords(review);
    }

    review = finalizeReview(review, useFullStop);
    words = countWords(review);

    const maxPad = length.bucket === 'short' ? (strict ? 3 : 6) : (strict ? 7 : 14);
    const minFactor = length.bucket === 'long' ? (strict ? 0.82 : 0.72) : (strict ? 0.78 : 0.68);
    const maxAllowed = length.max + maxPad;
    const minAllowed = Math.max(7, Math.floor(length.min * minFactor));

    if (words > maxAllowed) return { ok: false, error: 'Review too long for target length.' };
    if (words < minAllowed) return { ok: false, error: 'Review too short for target length.' };
    if (/[\u0900-\u097F]/.test(review)) return { ok: false, error: 'Devanagari used.' };
    if (AI_PHRASES.test(review)) return { ok: false, error: 'Robotic phrase used.' };
    if (startsBanned(review)) return { ok: false, error: 'Banned opening used.' };
    if (!languageOk(review, language, words)) return { ok: false, error: 'Wrong language style.' };
    if (!topic.must.test(review)) return { ok: false, error: 'Review missed the selected topic.' };
    if (topic.forbid && topic.forbid.test(review)) return { ok: false, error: 'Review mentioned an unrelated service.' };
    if (/\b(passenger bus|cab|taxi|flight|air cargo)\b/i.test(review)) {
      return { ok: false, error: 'Mentioned passenger/air transport instead of road goods transport.' };
    }
    if (extraChips.some((c) => !c.must.test(review))) return { ok: false, error: 'Review missed a selected keyword.' };

    const recentOpenings = recent.map((r) => r.open).filter(Boolean);
    if (tooSimilar(review, recentOpenings)) return { ok: false, error: 'Too similar to an earlier review.' };

    return {
      ok: true,
      review,
      usage,
      meta: {
        lines: length.lines,
        bucket: length.bucket,
        voice: persona.id,
        cls: persona.cls,
        topic: topic.id,
        opener,
        mid: middleFlow,
        ending,
        seo,
        model: model || null,
        open: openingOf(review),
      },
    };
  } catch (e) {
    return {
      ok: false,
      error: e?.name === 'AbortError' ? 'Request timed out.' : e?.message || 'Request failed.',
    };
  }
}

export async function POST(request) {
  try {
    const body = await request.json();
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return NextResponse.json({ error: 'API Key not configured.' }, { status: 500 });
    }
    if (rateLimited(request)) {
      return NextResponse.json({ error: 'Too many requests. Please wait a minute.' }, { status: 429 });
    }

    const recent = (Array.isArray(body.recentLengths) ? body.recentLengths : [])
      .filter((r) => r && typeof r === 'object')
      .slice(-RECENT_WINDOW);

    let lastError = 'Failed to generate review draft.';

    for (let round = 0; round < MAX_ROUNDS; round++) {
      const strict = round === 0;
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), CALL_TIMEOUT_MS);

      const result = await attempt(apiKey, body, recent, controller.signal, strict);
      clearTimeout(timer);

      if (result.ok) {
        remember(result.review);
        SERVER_KWS.push(result.meta.seo);
        while (SERVER_KWS.length > SEO_KEYWORDS.length) SERVER_KWS.shift();
        SERVER_LENGTHS.push({ lines: result.meta.lines, bucket: result.meta.bucket });
        while (SERVER_LENGTHS.length > RECENT_WINDOW) SERVER_LENGTHS.shift();

        if (result.usage) {
          console.log(
            `[API Cost] ${MODEL} | In: ${result.usage.promptTokenCount} | Out: ${result.usage.candidatesTokenCount} | Total: ${result.usage.totalTokenCount}`
          );
        }
        return NextResponse.json({ review: result.review, meta: result.meta });
      }
      lastError = result.error;
    }

    throw new Error(lastError);
  } catch (error) {
    console.error('API Review Generation Error:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to generate review draft.' },
      { status: 500 }
    );
  }
}
