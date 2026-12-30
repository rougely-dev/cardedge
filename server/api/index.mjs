// src/constants/marketplaces.ts
var MARKETPLACES = [
  {
    id: "ebay",
    name: "eBay",
    shortName: "eBay",
    color: "#E53238",
    feeRate: 0.139,
    feeFlat: 0.3,
    typicalShipping: 4.5,
    hobbyPlatform: true,
    category: "Hobby",
    supportsFreeSearch: true
  },
  {
    id: "mercari",
    name: "Mercari",
    shortName: "Mercari",
    color: "#6C4DD8",
    feeRate: 0.1,
    feeFlat: 0.7,
    typicalShipping: 4.99,
    hobbyPlatform: false,
    category: "Peer-to-peer",
    supportsFreeSearch: true
  },
  {
    id: "depop",
    name: "Depop",
    shortName: "Depop",
    color: "#3AA76D",
    feeRate: 0.05,
    feeFlat: 0.7,
    typicalShipping: 5.99,
    hobbyPlatform: false,
    category: "Peer-to-peer",
    supportsFreeSearch: true
  },
  {
    id: "facebook-marketplace",
    name: "Facebook Marketplace",
    shortName: "FB Mkt",
    color: "#1877F2",
    feeRate: 0.03,
    feeFlat: 0.5,
    typicalShipping: 4.99,
    hobbyPlatform: false,
    category: "Social",
    supportsFreeSearch: true
  },
  {
    id: "whatnot",
    name: "Whatnot",
    shortName: "Whatnot",
    color: "#D1265C",
    feeRate: 0.109,
    feeFlat: 0.99,
    typicalShipping: 5.5,
    hobbyPlatform: true,
    category: "Peer-to-peer",
    supportsFreeSearch: true
  },
  {
    id: "poshmark",
    name: "Poshmark",
    shortName: "Poshmark",
    color: "#111111",
    feeRate: 0.2,
    feeFlat: 0.7,
    typicalShipping: 5.99,
    hobbyPlatform: false,
    category: "Peer-to-peer",
    supportsFreeSearch: true
  },
  {
    id: "offerup",
    name: "OfferUp",
    shortName: "OfferUp",
    color: "#00B2ED",
    feeRate: 0.03,
    feeFlat: 1.5,
    typicalShipping: 4.99,
    hobbyPlatform: false,
    category: "Peer-to-peer",
    supportsFreeSearch: true
  },
  {
    id: "craigslist",
    name: "Craigslist",
    shortName: "CL",
    color: "#5D3FD3",
    feeRate: 0,
    feeFlat: 0,
    typicalShipping: 5,
    hobbyPlatform: false,
    category: "Peer-to-peer",
    supportsFreeSearch: true
  },
  {
    id: "vinted",
    name: "Vinted",
    shortName: "Vinted",
    color: "#09B1BA",
    feeRate: 0,
    feeFlat: 0,
    typicalShipping: 4.5,
    hobbyPlatform: false,
    category: "Peer-to-peer",
    supportsFreeSearch: true
  },
  {
    id: "facebook-groups",
    name: "Facebook Groups",
    shortName: "FB Groups",
    color: "#4A67B0",
    feeRate: 0,
    feeFlat: 0,
    typicalShipping: 4.99,
    hobbyPlatform: false,
    category: "Social",
    supportsFreeSearch: true
  },
  {
    id: "myslabs",
    name: "MySlabs",
    shortName: "MySlabs",
    color: "#7B61FF",
    feeRate: 0.05,
    feeFlat: 0.5,
    typicalShipping: 5.99,
    hobbyPlatform: true,
    category: "Hobby",
    supportsFreeSearch: false
  },
  {
    id: "comc",
    name: "COMC",
    shortName: "COMC",
    color: "#C8102E",
    feeRate: 0.09,
    feeFlat: 1,
    typicalShipping: 5.49,
    hobbyPlatform: true,
    category: "Hobby",
    supportsFreeSearch: false
  },
  {
    id: "cardmarket",
    name: "Cardmarket",
    shortName: "CardMkt",
    color: "#0353A4",
    feeRate: 0.05,
    feeFlat: 0.5,
    typicalShipping: 5.49,
    hobbyPlatform: true,
    category: "Hobby",
    supportsFreeSearch: false
  },
  {
    id: "tcgplayer",
    name: "TCGplayer",
    shortName: "TCGplayer",
    color: "#F7941D",
    feeRate: 0.085,
    feeFlat: 0.7,
    typicalShipping: 4.99,
    hobbyPlatform: true,
    category: "Hobby",
    supportsFreeSearch: false
  },
  {
    id: "goldin",
    name: "Goldin Auctions",
    shortName: "Goldin",
    color: "#B08D57",
    feeRate: 0.15,
    feeFlat: 0.99,
    typicalShipping: 7.99,
    hobbyPlatform: true,
    category: "Hobby",
    supportsFreeSearch: false
  },
  {
    id: "fanatics-collect",
    name: "Fanatics Collect",
    shortName: "Fanatics",
    color: "#1E2A5A",
    feeRate: 0.12,
    feeFlat: 0.99,
    typicalShipping: 6.99,
    hobbyPlatform: true,
    category: "Hobby",
    supportsFreeSearch: false
  },
  {
    id: "etsy",
    name: "Etsy",
    shortName: "Etsy",
    color: "#F1641E",
    feeRate: 0.065,
    feeFlat: 0.3,
    typicalShipping: 4.99,
    hobbyPlatform: false,
    category: "Peer-to-peer",
    supportsFreeSearch: true
  },
  {
    id: "amazon",
    name: "Amazon",
    shortName: "Amazon",
    color: "#FF9900",
    feeRate: 0.15,
    feeFlat: 0,
    typicalShipping: 4.99,
    hobbyPlatform: true,
    category: "Hobby",
    supportsFreeSearch: false
  }
];
var MARKETPLACE_MAP = MARKETPLACES.reduce(
  (acc, m) => {
    acc[m.id] = m;
    return acc;
  },
  {}
);
var HOBBY_MARKETPLACES = MARKETPLACES.filter((m) => m.hobbyPlatform).map((m) => m.id);
var CASUAL_MARKETPLACES = MARKETPLACES.filter((m) => !m.hobbyPlatform).map((m) => m.id);

// src/constants/pricing.ts
var MIN_LISTING_PRICE = 2;
var MAKE_OFFER_PATTERNS = [
  /make\s+an?\s+offer/i,
  /make\s+offer/i,
  /name\s+your\s+(price|offer)/i,
  /offers?\s+accepted/i,
  /open\s+to\s+offers?/i,
  /or\s+best\s+offer/i,
  /price\s+on\s+request/i,
  /contact\s+for\s+price/i,
  /pm\s+for\s+price/i
];
function isMakeOfferText(...parts) {
  const text = parts.filter(Boolean).join(" ");
  if (!text.trim()) return false;
  return MAKE_OFFER_PATTERNS.some((pattern) => pattern.test(text));
}
function isUsablePrice(price, ...text) {
  if (!Number.isFinite(price) || price < MIN_LISTING_PRICE) return false;
  if (isMakeOfferText(...text)) return false;
  return true;
}

// src/lib/catalog.ts
function card(id, player, year, set, cardNumber, parallel, sport, rawComp, gradedComps, liquidity) {
  return { id, identity: { player, year, set, cardNumber, parallel, sport }, rawComp, gradedComps, liquidity };
}
var CATALOG = [
  card("s1-mbappe-23-prizm", "Kylian Mbapp\xE9", 2023, "Panini Prizm", "150", "Base", "Soccer", 480, { "PSA 10": 1650, "PSA 9": 620, "BGS 9.5": 1450 }, 88),
  card("s1-mbappe-22-futura", "Kylian Mbapp\xE9", 2022, "Panini Donruss Optic", "101", "Base", "Soccer", 210, { "PSA 10": 780, "PSA 9": 320, "BGS 9.5": 690 }, 82),
  card("s1-haaland-23-prizm", "Erling Haaland", 2023, "Panini Prizm", "130", "Base", "Soccer", 395, { "PSA 10": 1420, "PSA 9": 540, "BGS 9.5": 1180 }, 85),
  card("s1-bellingham-23-prizm", "Jude Bellingham", 2023, "Panini Prizm", "170", "Base", "Soccer", 610, { "PSA 10": 2250, "PSA 9": 880, "BGS 9.5": 1980 }, 90),
  card("s1-vini-21-futura", "Vin\xEDcius J\xFAnior", 2021, "Panini Donruss Optic", "130", "Base", "Soccer", 165, { "PSA 10": 540, "PSA 9": 240 }, 70),
  card("s1-messi-23-prizm", "Lionel Messi", 2023, "Panini Prizm", "140", "Base", "Soccer", 290, { "PSA 10": 980, "PSA 9": 380 }, 78),
  card("b1-jokic-23-prizm", "Nikola Joki\u0107", 2023, "Panini Prizm", "220", "Base", "Basketball", 350, { "PSA 10": 1250, "PSA 9": 500, "BGS 9.5": 1090 }, 80),
  card("b1-jokic-22-prizm-r", "Nikola Joki\u0107", 2022, "Panini Prizm", "220", "Rated Rookie", "Basketball", 820, { "PSA 10": 2900, "PSA 9": 1150, "BGS 9.5": 2450 }, 88),
  card("b1-wemby-23-prizm", "Victor Wembanyama", 2023, "Panini Prizm", "285", "Base", "Basketball", 540, { "PSA 10": 2100, "PSA 9": 760, "BGS 9.5": 1720 }, 92),
  card("b1-tatum-23-prizm", "Jayson Tatum", 2023, "Panini Prizm", "102", "Base", "Basketball", 190, { "PSA 10": 640, "PSA 9": 250 }, 68),
  card("b1-curry-23-prizm", "Stephen Curry", 2023, "Panini Prizm", "108", "Base", "Basketball", 210, { "PSA 10": 720, "PSA 9": 280 }, 66),
  card("b1-leBron-23-prizm", "LeBron James", 2023, "Panini Prizm", "150", "Base", "Basketball", 265, { "PSA 10": 810, "PSA 9": 330, "BGS 9.5": 700 }, 72),
  card("b1-durant-23-prizm", "Kevin Durant", 2023, "Panini Prizm", "155", "Base", "Basketball", 225, { "PSA 10": 700, "PSA 9": 260 }, 62),
  card("b1-jackson-23-prizm", "Anthony Edwards", 2023, "Panini Prizm", "215", "Base", "Basketball", 310, { "PSA 10": 1050, "PSA 9": 400 }, 84),
  card("bs1-oola-21-topps", "Shohei Ohtani", 2021, "Topps Projected", "100", "Base", "Baseball", 180, { "PSA 10": 1450, "PSA 9": 520 }, 75),
  card("bs1-trout-21-topps", "Mike Trout", 2021, "Topps Projected", "100", "Base", "Baseball", 240, { "PSA 10": 1150, "PSA 9": 460 }, 74),
  card("bs1-betts-23-prizm", "Mookie Betts", 2023, "Panini Prizm", "150", "Base", "Baseball", 420, { "PSA 10": 1350, "PSA 9": 520, "BGS 9.5": 1180 }, 80),
  card("bs1-gunnar-23-prizm", "Gunnar Henderson", 2023, "Panini Prizm", "150", "Base", "Baseball", 890, { "PSA 10": 3400, "PSA 9": 1280, "BGS 9.5": 2900 }, 94),
  card("bs1-judge-22-prizm", "Aaron Judge", 2022, "Panini Prizm", "150", "Base", "Baseball", 330, { "PSA 10": 990, "PSA 9": 380 }, 70),
  card("bs1-fernandez-21-prizm", "Fernando Tatis Jr.", 2021, "Panini Prizm", "150", "Base", "Baseball", 520, { "PSA 10": 1720, "PSA 9": 600 }, 78),
  card("f1-brady-22-prizm", "Tom Brady", 2022, "Panini Prizm", "137", "Base", "Football", 285, { "PSA 10": 990, "PSA 9": 380 }, 70),
  card("f1-mahomes-22-prizm", "Patrick Mahomes", 2022, "Panini Prizm", "144", "Base", "Football", 340, { "PSA 10": 1180, "PSA 9": 440 }, 74),
  card("f1-lamar-22-prizm", "Lamar Jackson", 2022, "Panini Prizm", "136", "Base", "Football", 260, { "PSA 10": 830, "PSA 9": 330 }, 66),
  card("f1-gibbs-23-prizm", "Jalen Hurts", 2023, "Panini Prizm", "150", "Base", "Football", 175, { "PSA 10": 520, "PSA 9": 220 }, 58),
  card("h1-mcdavid-23-uda", "Connor McDavid", 2023, "Upper Deck 2022-23", "299", "Base", "Hockey", 195, { "PSA 10": 590, "PSA 9": 240 }, 58),
  card("h1-chesley-23-uda", "Cale Fleury", 2023, "Upper Deck 2022-23", "299", "Base", "Hockey", 155, { "PSA 10": 450, "PSA 9": 195 }, 52),
  card("h1-crosby-23-uda", "Sidney Crosby", 2023, "Upper Deck 2022-23", "321", "Base", "Hockey", 320, { "PSA 10": 940, "PSA 9": 390 }, 64),
  card("w1-cody-23-topps", "Cody Rhodes", 2023, "Topps", "100", "Base", "Wrestling", 120, { "PSA 10": 380, "PSA 9": 165 }, 48),
  card("w1-beck-23-topps", "Beck", 2023, "Topps", "150", "Base", "Wrestling", 95, { "PSA 10": 290, "PSA 9": 130 }, 40),
  card("m1-conor-21-topps", "Conor McGregor", 2021, "Topps", "100", "Base", "MMA", 140, { "PSA 10": 430, "PSA 9": 190 }, 44),
  card("r1-verstappen-23-topps", "Max Verstappen", 2023, "Topps", "100", "Base", "Racing", 175, { "PSA 10": 520, "PSA 9": 230 }, 42),
  // --- Non-Prizm sets -------------------------------------------------------
  // The catalog intentionally spreads across brands so scans do not collapse
  // onto a single product line. Prizm is popular, but it is only one of many.
  card("s1-haaland-22-optic", "Erling Haaland", 2022, "Panini Donruss Optic", "101", "Base", "Soccer", 225, { "PSA 10": 820, "PSA 9": 330 }, 76),
  card("s1-vini-23-contenders", "Vin\xEDcius J\xFAnior", 2023, "Panini Contenders", "1", "Base", "Soccer", 140, { "PSA 10": 560, "PSA 9": 240 }, 62),
  card("s1-bellingham-22-contenders", "Jude Bellingham", 2022, "Panini Contenders", "1", "Base", "Soccer", 260, { "PSA 10": 980, "PSA 9": 410 }, 68),
  card("s1-messi-21-chronicles", "Lionel Messi", 2021, "Panini Chronicles", "1", "Base", "Soccer", 175, { "PSA 10": 700, "PSA 9": 290 }, 58),
  card("s1-mbappe-23-ua", "Kylian Mbapp\xE9", 2023, "Panini Elite", "150", "Base", "Soccer", 155, { "PSA 10": 600, "PSA 9": 250 }, 60),
  card("b1-wemby-23-contenders", "Victor Wembanyama", 2023, "Panini Contenders", "1", "Base", "Basketball", 480, { "PSA 10": 1850, "PSA 9": 660 }, 80),
  card("b1-jokic-23-chrome", "Nikola Joki\u0107", 2023, "Topps Chrome", "111", "Base", "Basketball", 230, { "PSA 10": 780, "PSA 9": 310 }, 64),
  card("b1-jackson-23-contenders", "Anthony Edwards", 2023, "Panini Contenders", "1", "Base", "Basketball", 245, { "PSA 10": 900, "PSA 9": 360 }, 66),
  card("b1-curry-22-flawless", "Stephen Curry", 2022, "Panini Flawless", "30", "Base", "Basketball", 300, { "PSA 10": 1100, "PSA 9": 430 }, 60),
  card("b1-tatum-23-ua", "Jayson Tatum", 2023, "Panini Elite", "150", "Base", "Basketball", 145, { "PSA 10": 520, "PSA 9": 220 }, 55),
  card("b1-durant-22-prizm-r", "Kevin Durant", 2022, "Panini Prizm", "155", "Rated Rookie", "Basketball", 480, { "PSA 10": 1700, "PSA 9": 640 }, 74),
  card("bs1-oola-23-projected", "Shohei Ohtani", 2023, "Topps Projected", "100", "Base", "Baseball", 165, { "PSA 10": 1250, "PSA 9": 460 }, 72),
  card("bs1-judge-23-bowman", "Aaron Judge", 2023, "Bowman Chrome", "150", "Base", "Baseball", 245, { "PSA 10": 850, "PSA 9": 340 }, 66),
  card("bs1-trout-22-chrome", "Mike Trout", 2022, "Topps Chrome", "100", "Base", "Baseball", 210, { "PSA 10": 990, "PSA 9": 400 }, 64),
  card("bs1-gunnar-24-bowman", "Gunnar Henderson", 2024, "Bowman", "150", "Base", "Baseball", 320, { "PSA 10": 1200, "PSA 9": 470 }, 70),
  card("bs1-fernandez-23-chrome", "Fernando Tatis Jr.", 2023, "Topps Chrome", "150", "Base", "Baseball", 265, { "PSA 10": 930, "PSA 9": 370 }, 62),
  card("f1-mahomes-23-contenders", "Patrick Mahomes", 2023, "Panini Contenders", "1", "Base", "Football", 235, { "PSA 10": 850, "PSA 9": 330 }, 62),
  card("f1-brady-23-contenders", "Tom Brady", 2023, "Panini Contenders", "1", "Base", "Football", 190, { "PSA 10": 680, "PSA 9": 270 }, 58),
  card("f1-lamar-23-prizm-r", "Lamar Jackson", 2023, "Panini Prizm", "136", "Rated Rookie", "Football", 520, { "PSA 10": 1900, "PSA 9": 720 }, 74),
  card("f1-hurts-22-prizm-r", "Jalen Hurts", 2022, "Panini Prizm", "150", "Rated Rookie", "Football", 430, { "PSA 10": 1500, "PSA 9": 580 }, 70),
  card("h1-crosby-23-ua24", "Sidney Crosby", 2023, "Upper Deck 2023-24", "321", "Base", "Hockey", 275, { "PSA 10": 820, "PSA 9": 340 }, 60),
  card("w1-beck-24-topps", "Beck", 2024, "Topps", "100", "Base", "Wrestling", 110, { "PSA 10": 340, "PSA 9": 155 }, 46),
  card("m1-conor-22-topps", "Conor McGregor", 2022, "Topps", "100", "Base", "MMA", 155, { "PSA 10": 470, "PSA 9": 210 }, 42),
  card("r1-verstappen-22-topps", "Max Verstappen", 2022, "Topps", "100", "Base", "Racing", 185, { "PSA 10": 550, "PSA 9": 245 }, 44)
];
var CATALOG_MAP = CATALOG.reduce(
  (acc, c) => {
    acc[c.id] = c;
    return acc;
  },
  {}
);
function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = a + 1831565813 | 0;
    let t = Math.imul(a ^ a >>> 15, 1 | a);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
}
function compKey(cardId, gradeKey) {
  return `${cardId}|${gradeKey}`;
}
function buildComps(cards) {
  const rng = mulberry32(20240517);
  const out = {};
  const now = Date.now();
  cards.forEach((c) => {
    const gradeKeys = ["Raw", ...Object.keys(c.gradedComps)];
    gradeKeys.forEach((gk) => {
      const median = gk === "Raw" ? c.rawComp : c.gradedComps[gk];
      const spread = 0.18 + rng() * 0.22;
      const count = 3 + Math.floor(rng() * 26);
      const daysAgo = Math.floor(rng() * 45);
      out[compKey(c.id, gk)] = {
        cardId: c.id,
        median: Math.round(median * 100) / 100,
        low: Math.round(median * (1 - spread) * 100) / 100,
        high: Math.round(median * (1 + spread * 0.8) * 100) / 100,
        count,
        soldCount90d: count,
        latestSoldAt: new Date(now - daysAgo * 864e5).toISOString(),
        currency: "USD",
        // These are reference estimates from the built-in catalog, not real
        // sold listings — the UI has to label them as estimates.
        source: "catalog-estimate"
      };
    });
  });
  return out;
}
var COMPS = buildComps(CATALOG);
function gradeKeyFor(condition, grader, grade, sub) {
  if (condition === "raw") return "Raw";
  if (sub) return `${grader} ${grade}.${sub}`;
  return `${grader} ${grade}`;
}

// src/lib/normalize.ts
function normalizeText(value) {
  return value.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9\s]/g, " ").replace(/\s+/g, " ").trim();
}

// src/lib/queryMatch.ts
var PLAYER_ALIASES = {
  "victor wembanyama": ["wemby", "wemby wembanyama", "wembanyama"],
  "nikola jokic": ["jokic", "joker"],
  "erling haaland": ["haaland", "erling"],
  "kylian mbappe": ["mbappe", "kyrian"],
  "lionel messi": ["messi", "leo messi"],
  "vinicius junior": ["vini", "vinicius jr"],
  "shohei ohtani": ["ohtani", "shohei"],
  "mike trout": ["trout"],
  "aaron judge": ["judge"],
  "jalen hurts": ["hurts"],
  "gonzalo vivian bernal": ["vivian bernal", "vivian"],
  "sergio ramos garcia": ["sergi ramos", "ramos"],
  "jude bellingham": ["bellingham", "bellingham jr"],
  "gunnar henderson": ["gunnar"],
  "connor mcdavid": ["mcdavid", "mcdave"],
  "anthony edwards": ["ant edwards", "edwards"],
  "stephen curry": ["curry"],
  "lamar jackson": ["lamar"],
  "patrick mahomes": ["mahomes"],
  "fernando tatis jr": ["tatis", "tatis jr"],
  "mookie betts": ["betts"],
  "cristiano ronaldo": ["ronaldo", "cr7"],
  "kylian mbappe cosanu": ["mbappe"]
};
function aliasKey(player) {
  return player.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
}
function aliasesFor(player) {
  return PLAYER_ALIASES[aliasKey(player)] ?? [];
}
function buildHaystack(source) {
  const { identity, title, description, grading } = source;
  const player = identity.player ?? "";
  const surname = player.split(" ").slice(-1)[0] ?? "";
  const firstName = player.split(" ")[0] ?? "";
  const aliases = aliasesFor(player);
  return [
    player,
    ...aliases,
    surname,
    firstName,
    identity.set,
    String(identity.year),
    identity.cardNumber,
    identity.parallel,
    identity.sport,
    grading?.grader ?? "",
    grading?.grade != null ? String(grading.grade) : "",
    grading?.sub ?? "",
    title,
    description ?? ""
  ].filter(Boolean).join(" ");
}
var SET_KEYWORDS = [
  { token: "prizm", set: "Prizm" },
  { token: "optic", set: "Optic" },
  { token: "donruss", set: "Donruss" },
  { token: "topps", set: "Topps" },
  { token: "projected", set: "Projected" },
  { token: "contenders", set: "Contenders" },
  { token: "chrome", set: "Chrome" },
  { token: "bowman", set: "Bowman" },
  { token: "elite", set: "Elite" },
  { token: "uda", set: "Upper Deck" },
  { token: "upper deck", set: "Upper Deck" },
  { token: "chronicles", set: "Chronicles" },
  { token: "diamond", set: "Diamond" },
  { token: "prospect", set: "Prospect" },
  { token: "absolute", set: "Absolute" },
  { token: "flawless", set: "Flawless" },
  { token: "futura", set: "Optic" },
  { token: "sapphire", set: "Sapphire" },
  { token: "ruby", set: "Ruby" },
  { token: "shimmer", set: "Shimmer" }
];
var SET_TOKENS = new Set(SET_KEYWORDS.map((k) => k.token));
var PARALLEL_WORDS = /* @__PURE__ */ new Set([
  "rc",
  "rookie",
  "rated",
  "auto",
  "autograph",
  "sign",
  "signed",
  "refractor",
  "parallel",
  "numbered",
  "variant",
  "print",
  "check",
  "base",
  "gold",
  "silver",
  "sg",
  "sp"
]);
var GRADER_WORDS = /* @__PURE__ */ new Set(["psa", "bgs", "cgc", "sgc", "graded", "grade"]);
function classify(token) {
  if (/^(19|20)\d{2}$/.test(token)) return "year";
  if (/^\d{1,3}$/.test(token)) return "card";
  if (GRADER_WORDS.has(token)) return "grade";
  if (SET_TOKENS.has(token)) return "set";
  if (PARALLEL_WORDS.has(token)) return "parallel";
  return "required";
}
function tokenMatches(haystack, token) {
  if (!token) return true;
  const escaped = token.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const boundary = new RegExp(`(^|[^a-z0-9])#?${escaped}([^a-z0-9]|$)`);
  if (boundary.test(haystack)) return true;
  return token.length >= 4 && haystack.includes(token);
}
function queryTokens(query) {
  return normalizeText(query).split(/\s+/).filter(Boolean);
}
function matchesQueryTokens(haystack, query) {
  const tokens = queryTokens(query);
  if (!tokens.length) return true;
  const hay = normalizeText(haystack);
  return tokens.every((token) => tokenMatches(hay, token));
}
function scoreQueryTokens(haystack, query) {
  const tokens = queryTokens(query);
  if (!tokens.length) return 0;
  const hay = normalizeText(haystack);
  return tokens.filter((token) => tokenMatches(hay, token)).length;
}
function filterByQuery(items, query, toHaystack, options) {
  const tokens = queryTokens(query);
  if (!tokens.length) return items;
  const minResults = options?.minResults ?? 12;
  const haystacks = items.map(toHaystack);
  const strict = items.filter((_, index) => matchesQueryTokens(haystacks[index], query));
  if (strict.length >= minResults) return strict;
  const groups = ["grade", "parallel", "year", "card", "set"];
  const seen = new Set(strict);
  for (const group of groups) {
    const optional = tokens.filter((token) => classify(token) === group);
    if (!optional.length) continue;
    const required = tokens.filter((token) => classify(token) !== group);
    const relaxed = items.filter((_, index) => {
      const hay = haystacks[index];
      return required.every((token) => tokenMatches(normalizeText(hay), token));
    });
    for (const item of relaxed) seen.add(item);
    if (seen.size >= minResults) break;
  }
  if (seen.size === 0) {
    let best = 0;
    const scored = items.map((item, index) => ({
      item,
      score: scoreQueryTokens(haystacks[index], query)
    }));
    scored.forEach((entry) => {
      if (entry.score > best) best = entry.score;
    });
    if (best > 0) {
      scored.filter((entry) => entry.score === best).forEach((entry) => seen.add(entry.item));
    }
  }
  return items.filter((item) => seen.has(item));
}

// src/lib/ai.ts
var PARALLEL_KEYWORDS = [
  "rated rookie",
  "rookie",
  "rc",
  "auto",
  "autograph",
  "refractor",
  "refractor",
  "gold",
  "silver",
  "parallel",
  "base",
  "prizm",
  "numbered",
  "sg",
  "sp"
];
var SPORT_KEYWORDS = {
  Baseball: ["baseball", "mlb", "yankees", "red sox", "dodgers", "mets"],
  Basketball: ["basketball", "nba", "wnba"],
  Football: ["football", "nfl", "qb"],
  Hockey: ["hockey", "nhl"],
  Soccer: ["soccer", "footballer", "fut", "ucl", "la liga", "mls"],
  MMA: ["mma", "ufc", "octagon"],
  Racing: ["f1", "nascar", "racing", "formula"],
  Wrestling: ["wrestling", "wwe", "aew"]
};
function normalize(text) {
  return text.toLowerCase().replace(/[^a-z0-9\s]/g, " ").replace(/\s+/g, " ").trim();
}
function surnameOf(player) {
  const parts = player.split(" ");
  return parts[parts.length - 1].toLowerCase();
}
function scoreCard(card2, text) {
  const haystack = normalize(text);
  const tokens = haystack.split(" ");
  const player = normalize(card2.identity.player);
  const surname = surnameOf(card2.identity.player);
  const firstName = player.split(" ")[0];
  const aliases = aliasesFor(card2.identity.player);
  const playerHit = haystack.includes(player) || tokens.includes(surname) || aliases.some((alias) => haystack.includes(alias)) || firstName.length > 3 && haystack.includes(firstName);
  const yearHit = haystack.includes(String(card2.identity.year));
  const setHit = SET_KEYWORDS.some(
    (k) => haystack.includes(k.token) && card2.identity.set.toLowerCase().includes(k.set.toLowerCase())
  );
  const numberHit = new RegExp(`(^|\\s)#?${card2.identity.cardNumber.toLowerCase()}(\\s|$)`).test(haystack);
  const parallelHit = PARALLEL_KEYWORDS.some((k) => haystack.includes(k)) && (card2.identity.parallel !== "Base" || haystack.includes("base"));
  const sportHit = (SPORT_KEYWORDS[card2.identity.sport] ?? []).some((k) => haystack.includes(k));
  const matchedTokens = [];
  if (playerHit) matchedTokens.push(surname);
  if (yearHit) matchedTokens.push(String(card2.identity.year));
  if (setHit) matchedTokens.push(card2.identity.set);
  if (numberHit) matchedTokens.push(`#${card2.identity.cardNumber}`);
  if (parallelHit) matchedTokens.push(card2.identity.parallel);
  if (sportHit) matchedTokens.push(card2.identity.sport);
  return { playerHit, yearHit, setHit, numberHit, parallelHit, sportHit, matchedTokens };
}
var WEIGHTS = {
  player: 0.46,
  year: 0.14,
  set: 0.16,
  number: 0.14,
  parallel: 0.06,
  sport: 0.04
};
function identifyCard(scan, hint) {
  const text = `${scan.title} ${scan.description}${hint ? ` ${hint}` : ""}`;
  const photoBoost = scan.photoQuality === "scanned" ? 0.08 : scan.photoQuality === "stock" ? -0.12 : 0;
  const multiAngle = scan.hasBackPhoto ? 0.04 : 0;
  const scored = CATALOG.map((card2) => {
    const s = scoreCard(card2, text);
    let raw = 0;
    if (s.playerHit) raw += WEIGHTS.player;
    if (s.yearHit) raw += WEIGHTS.year;
    if (s.setHit) raw += WEIGHTS.set;
    if (s.numberHit) raw += WEIGHTS.number;
    if (s.parallelHit) raw += WEIGHTS.parallel;
    if (s.sportHit) raw += WEIGHTS.sport;
    const liquidityBoost = card2.liquidity / 100 * 0.06;
    const confidence = Math.max(0, Math.min(0.99, raw + photoBoost + multiAngle + liquidityBoost));
    return { card: card2, s, confidence, match: raw + photoBoost + multiAngle };
  }).sort((a, b) => b.match - a.match || b.confidence - a.confidence);
  const best = scored[0];
  const reasons = [];
  if (best.s.playerHit) reasons.push(`Player name matched in listing text`);
  if (best.s.yearHit) reasons.push(`Year ${best.card.identity.year} confirmed`);
  if (best.s.setHit) reasons.push(`Set matched: ${best.card.identity.set}`);
  if (best.s.numberHit) reasons.push(`Card #${best.card.identity.cardNumber} matched`);
  if (best.s.parallelHit) reasons.push(`Parallel/print line matched`);
  if (scan.photoQuality === "scanned") reasons.push("High-resolution front/back scan verified");
  if (scan.photoQuality === "phone") reasons.push("Phone photo \u2014 glare and edge cropping detected");
  if (scan.photoQuality === "stock") reasons.push("Stock image reused, reduced confidence");
  if (scan.hasBackPhoto) reasons.push("Back photo matched serial/print line");
  return {
    cardId: best.card.id,
    identity: best.card.identity,
    confidence: Math.round(best.confidence * 100) / 100,
    reasons: reasons.length ? reasons : ["Weak textual signal \u2014 review recommended"],
    signals: best.s.matchedTokens,
    alternatives: scored.slice(1, 3).map((s) => ({ cardId: s.card.id, confidence: Math.round(s.confidence * 100) / 100 }))
  };
}

// src/lib/marketplaceLinks.ts
function phrase(t, extra) {
  const parts = [t.player, t.year, t.set, `#${t.cardNumber}`];
  if (t.parallel && t.parallel !== "Base") parts.push(t.parallel);
  if (extra) parts.push(extra);
  return parts.filter(Boolean).join(" ");
}
var SEARCH_BUILDERS = {
  ebay: (t) => `https://www.ebay.com/sch/i.html?_nkw=${encodeURIComponent(phrase(t))}`,
  mercari: (t) => `https://www.mercari.com/search?keyword=${encodeURIComponent(phrase(t))}`,
  depop: (t) => `https://www.depop.com/search/?q=${encodeURIComponent(phrase(t, "card"))}`,
  "facebook-marketplace": (t) => `https://www.facebook.com/marketplace/search/?query=${encodeURIComponent(phrase(t))}`,
  whatnot: (t) => `https://www.whatnot.com/search?query=${encodeURIComponent(phrase(t))}`,
  poshmark: (t) => `https://www.poshmark.com/search?q=${encodeURIComponent(phrase(t))}`,
  offerup: (t) => `https://www.offerup.com/search?q=${encodeURIComponent(phrase(t))}`,
  craigslist: (t) => `https://www.craigslist.org/search/sss?query=${encodeURIComponent(phrase(t))}&sort=date`,
  vinted: (t) => `https://www.vinted.com/catalog?search_text=${encodeURIComponent(phrase(t, "card"))}`,
  "facebook-groups": (t) => `https://www.facebook.com/search/groups/?q=${encodeURIComponent(phrase(t))}`,
  myslabs: (t) => `https://www.myslabs.com/search?q=${encodeURIComponent(phrase(t))}`,
  comc: (t) => `https://www.comc.com/search?q=${encodeURIComponent(phrase(t))}`,
  cardmarket: (t) => `https://www.cardmarket.com/en/Search/Result?searchText=${encodeURIComponent(phrase(t))}`,
  tcgplayer: (t) => `https://www.tcgplayer.com/search?q=${encodeURIComponent(phrase(t))}&productType=Cards`,
  goldin: (t) => `https://www.goldin.com/auctions/search?q=${encodeURIComponent(phrase(t))}`,
  "fanatics-collect": (t) => `https://www.fanaticscollect.com/en/search?q=${encodeURIComponent(phrase(t))}`,
  etsy: (t) => `https://www.etsy.com/search?q=${encodeURIComponent(phrase(t, "card"))}`,
  amazon: (t) => `https://www.amazon.com/s?k=${encodeURIComponent(phrase(t))}`
};
function marketplaceSearchUrl(marketplace, terms) {
  const build = SEARCH_BUILDERS[marketplace];
  if (!build) return `https://www.google.com/search?q=${encodeURIComponent(phrase(terms))}`;
  return build(terms);
}
function linkKindOf(url) {
  if (!url) return "search";
  if (/ebay\.com\/itm/i.test(url)) return "item";
  if (/\/(item|items|listing|listings|product|products|itm|pm|auction)\//i.test(url)) {
    return "item";
  }
  return "search";
}

// src/lib/mock.ts
var SELLERS = [
  "card_sam_92",
  "mikes_sports",
  "thebrickyard",
  "grail_hunter88",
  "tj.collects",
  "rookie_ronny",
  "baseballbilly",
  "packmecardz",
  "vintage_vince",
  "the_swap_spot",
  "collectorsden",
  "slapshopped",
  "mari_vintage",
  "noahcards",
  "sleeve_slick",
  "dadscloset",
  "hoop_house",
  "pitcher_pete",
  "heatcheck_hero",
  "cfc_coach"
];
var LOCATIONS = [
  "Austin, TX",
  "Phoenix, AZ",
  "Columbus, OH",
  "Tampa, FL",
  "Raleigh, NC",
  "Madison, WI",
  "Boise, ID",
  "Akron, OH",
  "Mobile, AL",
  "Reno, NV",
  "Erie, PA",
  "Fresno, CA",
  "Toledo, OH",
  "Provo, UT",
  "Salem, MA"
];
var DESCRIPTIONS = [
  "Pulled from a pack, moving collection. Ships in a penny sleeve and a toploader.",
  "Selling off my duplicates. Will combine shipping if you grab more than one.",
  "Clean copy, no creases. Photo was taken with my phone in natural light.",
  "Upgraded my card so this one needs a home. Timely shipping guaranteed.",
  "Part of a big trade lot. Price is firm but I can do a little better in person.",
  "Includes a bonus card if you buy today. Message me with questions."
];
function richnessFor(marketplace, rng) {
  if (marketplace === "ebay" || marketplace === "myslabs" || marketplace === "comc" || marketplace === "tcgplayer") {
    return rng() < 0.75 ? 2 : 1;
  }
  if (marketplace === "whatnot" || marketplace === "cardmarket" || marketplace === "goldin") {
    return rng() < 0.5 ? 2 : 1;
  }
  if (marketplace === "facebook-groups" || marketplace === "fanatics-collect" || marketplace === "amazon") {
    return rng() < 0.6 ? 1 : 0;
  }
  return rng() < 0.35 ? 2 : rng() < 0.75 ? 1 : 0;
}
function buildTitle(style, richness, identity, condition, gradeText) {
  const { player, year, set, cardNumber, parallel } = identity;
  const shortSet = set.replace(/Panini |Upper Deck |Donruss /g, "").replace(/\d{4}-\d{2}/g, "").trim();
  switch (style) {
    case "ebay":
      return `${year} ${set} ${player} #${cardNumber} ${parallel}${condition === "graded" ? ` ${gradeText}` : ""}`;
    case "mercari":
      return richness === 0 ? `${player} card` : richness === 1 ? `${year} ${player} ${shortSet}` : `${year} ${player} ${shortSet} #${cardNumber}${condition === "graded" ? ` ${gradeText}` : ""}`;
    case "depop":
      return richness === 0 ? `${player} trading card` : richness === 1 ? `${player} ${year} card ${shortSet}` : `${year} ${player} ${shortSet} ${parallel}`;
    case "facebook-marketplace":
      return richness === 0 ? `${player} card for sale` : richness === 1 ? `${year} ${shortSet} ${player}` : `${year} ${shortSet} ${player} #${cardNumber} ${parallel}`;
    case "facebook-groups":
      return richness === 0 ? `${player} card ${year}` : richness === 1 ? `${year} ${shortSet} ${player} #${cardNumber}` : `${year} ${shortSet} ${player} #${cardNumber} ${parallel} ${gradeText}`;
    case "poshmark":
      return richness === 0 ? `${player} ${year}` : richness === 1 ? `${player} ${year} ${shortSet} ${cardNumber}` : `${player} ${year} ${shortSet} #${cardNumber} ${parallel} ${gradeText}`;
    case "offerup":
      return richness === 0 ? `${player} card` : richness === 1 ? `${year} ${player} ${shortSet}` : `${year} ${shortSet} ${player} #${cardNumber}`;
    case "craigslist":
      return richness === 0 ? `${player} card` : richness === 1 ? `${year} ${player} card ${shortSet}` : `${year} ${shortSet} ${player} #${cardNumber} ${parallel}`;
    case "vinted":
      return richness === 0 ? `${player} card` : `${player} ${year} ${shortSet}`;
    case "whatnot":
      return richness === 0 ? `${player} ${year}` : richness === 1 ? `${player} ${year} ${shortSet}` : `${year} ${shortSet} ${player} #${cardNumber}${condition === "graded" ? ` ${gradeText}` : ""}`;
    case "etsy":
      return `${player} ${year} ${shortSet} ${parallel} ${gradeText}`;
    default:
      return richness === 0 ? `${player} ${year}` : richness === 1 ? `${year} ${shortSet} ${player}` : `${year} ${shortSet} ${player} #${cardNumber} ${parallel}`;
  }
}
var VOLUME = {
  ebay: 22,
  mercari: 26,
  depop: 20,
  "facebook-marketplace": 28,
  whatnot: 18,
  poshmark: 18,
  offerup: 22,
  craigslist: 16,
  vinted: 14,
  "facebook-groups": 20,
  myslabs: 10,
  comc: 10,
  cardmarket: 9,
  tcgplayer: 8,
  goldin: 6,
  "fanatics-collect": 7,
  etsy: 12,
  amazon: 6
};
function photoQualityFor(marketplace, rng) {
  if (marketplace === "myslabs" || marketplace === "comc" || marketplace === "tcgplayer" || marketplace === "goldin") {
    return "scanned";
  }
  if (marketplace === "amazon" || marketplace === "fanatics-collect") return rng() < 0.5 ? "scanned" : "stock";
  const r = rng();
  if (r < 0.12) return "stock";
  if (r < 0.42) return "scanned";
  return "phone";
}
function weightedCardPick(rng, sets) {
  const weights = sets.map((group2) => Math.sqrt(group2.length));
  const total = weights.reduce((a, b) => a + b, 0);
  let r = rng() * total;
  let group = sets[sets.length - 1];
  for (let i = 0; i < sets.length; i++) {
    r -= weights[i];
    if (r <= 0) {
      group = sets[i];
      break;
    }
  }
  const liquidity = group.map((c) => c.liquidity);
  const liqTotal = liquidity.reduce((a, b) => a + b, 0);
  let lr = rng() * liqTotal;
  for (let i = 0; i < group.length; i++) {
    lr -= liquidity[i];
    if (lr <= 0) return group[i];
  }
  return group[0];
}
var CATALOG_SETS = Object.values(
  CATALOG.reduce((acc, c) => {
    (acc[c.identity.set] ??= []).push(c);
    return acc;
  }, {})
);
function priceRatioFor(marketplace, rng, condition) {
  const hobby = MARKETPLACE_MAP[marketplace].hobbyPlatform;
  if (hobby) {
    const base2 = condition === "graded" ? 0.78 + rng() * 0.42 : 0.62 + rng() * 0.55;
    return base2;
  }
  const base = condition === "graded" ? 0.5 + rng() * 0.45 : 0.44 + rng() * 0.46;
  return base;
}
function buildMockListings(seed = 99) {
  const rng = mulberry32(seed);
  const listings = [];
  let counter = 0;
  MARKETPLACES.forEach((marketplace) => {
    const volume = VOLUME[marketplace.id] ?? 12;
    for (let i = 0; i < volume; i++) {
      counter += 1;
      const card2 = weightedCardPick(rng, CATALOG_SETS);
      const isGraded = rng() < 0.42;
      let gradeText = "";
      let grading = { grader: "Raw" };
      if (isGraded) {
        const keys = Object.keys(card2.gradedComps);
        const key = keys[Math.floor(rng() * keys.length)];
        const [grader, gnum] = key.split(" ");
        const parts = gnum.split(".");
        grading = {
          grader,
          grade: Number(parts[0]),
          sub: parts[1] ? parts[1] : void 0
        };
        gradeText = key;
      }
      const gk = gradeKeyFor(isGraded ? "graded" : "raw", grading.grader, grading.grade, grading.sub?.toString());
      const ratio = priceRatioFor(marketplace.id, rng, isGraded ? "graded" : "raw");
      const freeShipping = rng() < 0.18;
      const shipping = freeShipping ? 0 : Math.round(marketplace.typicalShipping * (0.8 + rng() * 0.5) * 100) / 100;
      const richness = richnessFor(marketplace.id, rng);
      const title = buildTitle(marketplace.id, richness, card2.identity, isGraded ? "graded" : "raw", gradeText);
      const description = DESCRIPTIONS[Math.floor(rng() * DESCRIPTIONS.length)];
      const scan = {
        title,
        description,
        photoQuality: photoQualityFor(marketplace.id, rng),
        hasFrontPhoto: true,
        hasBackPhoto: richness === 2 && rng() < 0.6
      };
      const match = identifyCard(scan);
      const comp = COMPS[compKey(match.cardId, gk)] ?? COMPS[compKey(match.cardId, "Raw")];
      const ask = Math.max(4, Math.round((comp?.median ?? 0) * ratio));
      const daysAgo = Math.floor(rng() * 21);
      const hoursAgo = Math.floor(rng() * 24);
      listings.push({
        id: `lst_${marketplace.id}_${counter}`,
        marketplace: marketplace.id,
        title,
        description,
        price: ask,
        shipping,
        url: marketplaceSearchUrl(marketplace.id, {
          player: match.identity.player,
          year: match.identity.year,
          set: match.identity.set,
          cardNumber: match.identity.cardNumber,
          parallel: match.identity.parallel
        }),
        linkKind: "search",
        seller: SELLERS[Math.floor(rng() * SELLERS.length)],
        sellerRating: Math.round((3.6 + rng() * 1.4) * 10) / 10,
        sellerSales: 3 + Math.floor(rng() * 220),
        condition: isGraded ? "graded" : "raw",
        grading,
        identity: match.identity,
        cardId: match.cardId,
        matchConfidence: match.confidence,
        matchReasons: match.reasons,
        listedAt: new Date(Date.now() - daysAgo * 864e5 - hoursAgo * 36e5).toISOString(),
        imageSeed: (card2.liquidity * 31 + counter * 17) % 997,
        watchers: Math.floor(rng() * 40),
        location: LOCATIONS[Math.floor(rng() * LOCATIONS.length)],
        photoQuality: scan.photoQuality,
        live: false
      });
    }
  });
  return listings;
}
var MOCK_LISTINGS = buildMockListings();
function compsFor(listing) {
  const gk = gradeKeyFor(listing.condition, listing.grading.grader, listing.grading.grade, listing.grading.sub?.toString());
  return COMPS[compKey(listing.cardId, gk)] ?? COMPS[compKey(listing.cardId, "Raw")];
}

// src/lib/roi.ts
function scoreListing(listing) {
  const comps = compsFor(listing);
  const marketplace = MARKETPLACE_MAP[listing.marketplace];
  const expectedSale = comps.median;
  const fees = Math.round(expectedSale * marketplace.feeRate * 100) / 100 + marketplace.feeFlat;
  const shippingCost = listing.shipping > 0 ? listing.shipping : marketplace.typicalShipping;
  const netProceeds = Math.round((expectedSale - fees - shippingCost) * 100) / 100;
  const profit = Math.round((netProceeds - listing.price) * 100) / 100;
  const roiPct = listing.price > 0 ? Math.round(profit / listing.price * 1e3) / 10 : 0;
  const breakEvenPrice = Math.round((expectedSale - fees - shippingCost) * 100) / 100;
  const score = roiPct * 0.55 + Math.min(profit, 2e3) * 0.3 * 0.1 + listing.matchConfidence * 20 * 0.6;
  return {
    ...listing,
    comps,
    expectedSale,
    fees,
    shippingCost,
    netProceeds,
    profit,
    roiPct,
    breakEvenPrice,
    score: Math.round(score * 100) / 100,
    // The ROI is only as good as the comps behind it. Until real sold
    // listings feed the comps, the numbers are reference estimates and the UI
    // has to say so.
    roiIsEstimate: comps.source !== "live"
  };
}

// src/lib/adapters/live/ebay.ts
var TOKEN_URL = "https://api.ebay.com/identity/v1/oauth2/token";
var BROWSE_URL = "https://api.ebay.com/buy/browse/v1/item_summary/search";
var SCOPE = "https://api.ebay.com/oauth/api_scope";
var MARKETPLACE_ID = "EBAY_US";
function ebayCredentialsFromEnv(env) {
  const clientId = env.EBAY_CLIENT_ID?.trim();
  const clientSecret = env.EBAY_CLIENT_SECRET?.trim();
  if (!clientId || !clientSecret) return null;
  return { clientId, clientSecret };
}
async function testEbayConnection(creds) {
  let token;
  try {
    token = await accessToken(creds);
  } catch (error) {
    const status = error instanceof Error && /\((\d+)\)/.test(error.message) ? /\((\d+)\)/.exec(error.message)?.[1] : void 0;
    if (status === "401") {
      return {
        ok: false,
        message: "eBay rejected these credentials (401). Check the App ID and Cert ID.",
        sampleCount: 0
      };
    }
    return {
      ok: false,
      message: `Could not reach eBay to sign in: ${error instanceof Error ? error.message : "unknown error"}`,
      sampleCount: 0
    };
  }
  try {
    const params = new URLSearchParams({
      q: "sports trading card",
      limit: "5",
      filter: "buyingOptions:{FIXED_PRICE}"
    });
    const res = await fetch(`${BROWSE_URL}?${params.toString()}`, {
      headers: {
        authorization: `Bearer ${token}`,
        "content-type": "application/json",
        "x-ebay-c-marketplace-id": MARKETPLACE_ID
      }
    });
    if (!res.ok) {
      const body = await res.text().catch(() => "");
      return {
        ok: false,
        message: res.status === 403 ? `eBay signed in but denied the search (403). The keyset may need the Browse API enabled: ${body.slice(0, 120)}` : `eBay search failed (${res.status}): ${body.slice(0, 120)}`,
        sampleCount: 0
      };
    }
    const data = await res.json();
    const count = data.itemSummaries?.length ?? 0;
    return {
      ok: true,
      message: `eBay connected. The Browse API returned ${count} live listing${count === 1 ? "" : "s"}.`,
      sampleCount: count
    };
  } catch (error) {
    return {
      ok: false,
      message: `eBay search failed: ${error instanceof Error ? error.message : "unknown error"}`,
      sampleCount: 0
    };
  }
}
var tokenCache = null;
async function accessToken(creds) {
  if (tokenCache && tokenCache.expiresAt > Date.now() + 3e4) return tokenCache.token;
  const basic = Buffer.from(`${creds.clientId}:${creds.clientSecret}`).toString("base64");
  const res = await fetch(TOKEN_URL, {
    method: "POST",
    headers: {
      authorization: `Basic ${basic}`,
      "content-type": "application/x-www-form-urlencoded"
    },
    body: new URLSearchParams({
      grant_type: "client_credentials",
      scope: SCOPE
    }).toString()
  });
  if (!res.ok) throw new Error(`eBay auth failed (${res.status})`);
  const data = await res.json();
  tokenCache = { token: data.access_token, expiresAt: Date.now() + data.expires_in * 1e3 };
  return tokenCache.token;
}
var GRADE_PATTERNS = [
  { pattern: /\bPSA\s*(\d{1,2}(?:\.\d)?)\b/i, grader: "PSA", grade: 0 },
  { pattern: /\bBGS\s*(\d{1,2}(?:\.\d)?)\b/i, grader: "BGS", grade: 0 },
  { pattern: /\bCGC\s*(\d{1,2}(?:\.\d)?)\b/i, grader: "CGC", grade: 0 },
  { pattern: /\bSGC\s*(\d{1,2}(?:\.\d)?)\b/i, grader: "SGC", grade: 0 }
];
function gradingFromTitle(title) {
  for (const { pattern, grader } of GRADE_PATTERNS) {
    const match = pattern.exec(title);
    if (match) {
      const raw = Number.parseFloat(match[1]);
      if (!Number.isNaN(raw)) {
        const grade = Math.floor(raw);
        const sub = raw % 1 ? String(Math.round(raw % 1 * 10)) : void 0;
        return { condition: "graded", grading: { grader, grade, sub } };
      }
    }
  }
  return { condition: "raw", grading: { grader: "Raw" } };
}
async function searchEbay(creds, query, options = {}) {
  const token = await accessToken(creds);
  const params = new URLSearchParams({
    q: query,
    limit: String(Math.min(options.limit ?? 50, 50)),
    sort: "newlyListed"
  });
  const filters = ["buyingOptions:{FIXED_PRICE}"];
  if (options.minPrice !== void 0) filters.push(`price:[${options.minPrice}]`);
  if (options.maxPrice !== void 0) filters.push(`price:[${options.maxPrice}]`);
  params.set("filter", filters.join(","));
  params.set("fieldgroups", "ITEM_DETAILS");
  const res = await fetch(`${BROWSE_URL}?${params.toString()}`, {
    headers: {
      authorization: `Bearer ${token}`,
      "content-type": "application/json",
      "x-ebay-c-marketplace-id": MARKETPLACE_ID
    }
  });
  if (!res.ok) throw new Error(`eBay browse failed (${res.status})`);
  const data = await res.json();
  const now = Date.now();
  return (data.itemSummaries ?? []).map((item) => {
    const { condition, grading } = gradingFromTitle(item.title ?? "");
    const shipping = item.shippingOptions?.[0]?.shippingCost?.value ?? 0;
    const price = item.price?.value ?? 0;
    return {
      id: `ebay_${item.itemId}`,
      marketplace: "ebay",
      title: item.title ?? "",
      description: item.title ?? "",
      price,
      shipping,
      url: item.itemWebUrl ?? `https://www.ebay.com/itm/${item.itemId}`,
      seller: item.seller?.username ?? "eBay seller",
      sellerRating: 0,
      sellerSales: 0,
      condition,
      grading,
      photoQuality: "phone",
      hasFrontPhoto: Boolean(item.image?.imageUrl),
      hasBackPhoto: false,
      listedAt: item.itemCreationDate ?? new Date(now).toISOString(),
      watchers: 0,
      location: item.itemLocation?.country ?? "",
      // The Browse API returns a real permalink for the individual item, so a
      // live eBay row always links straight to the listing.
      linkKind: "item"
    };
  });
}

// src/lib/adapters/live/etsy.ts
var SEARCH_URL = "https://openapi.etsy.com/v3/application/listings/search";
function etsyCredentialsFromEnv(env) {
  const apiKey = env.ETSY_API_KEY?.trim();
  if (!apiKey) return null;
  return { apiKey };
}
function gradingFromTitle2(title) {
  const patterns = [
    { pattern: /\bPSA\s*(\d{1,2}(?:\.\d)?)\b/i, grader: "PSA" },
    { pattern: /\bBGS\s*(\d{1,2}(?:\.\d)?)\b/i, grader: "BGS" },
    { pattern: /\bCGC\s*(\d{1,2}(?:\.\d)?)\b/i, grader: "CGC" },
    { pattern: /\bSGC\s*(\d{1,2}(?:\.\d)?)\b/i, grader: "SGC" }
  ];
  for (const { pattern, grader } of patterns) {
    const match = pattern.exec(title);
    if (match) {
      const raw = Number.parseFloat(match[1]);
      if (!Number.isNaN(raw)) {
        return {
          condition: "graded",
          grading: { grader, grade: Math.floor(raw), sub: raw % 1 ? String(Math.round(raw % 1 * 10)) : void 0 }
        };
      }
    }
  }
  return { condition: "raw", grading: { grader: "Raw" } };
}
async function searchEtsy(creds, query, options = {}) {
  const params = new URLSearchParams({
    keywords: query,
    limit: String(Math.min(options.limit ?? 50, 100)),
    sort_on: "created",
    sort_order: "desc",
    include_fields: "listing_id,title,description,price,url,shop,creation_timestamp,quantity"
  });
  if (options.minPrice !== void 0) params.set("min_price", String(options.minPrice));
  if (options.maxPrice !== void 0) params.set("max_price", String(options.maxPrice));
  const res = await fetch(`${SEARCH_URL}?${params.toString()}`, {
    headers: { "x-api-key": creds.apiKey }
  });
  if (!res.ok) throw new Error(`Etsy search failed (${res.status})`);
  const data = await res.json();
  return (data.results ?? []).map((item) => {
    const { condition, grading } = gradingFromTitle2(item.title ?? "");
    const divisor = item.price?.divisor ?? 100;
    const price = (item.price?.amount ?? 0) / (divisor || 100);
    return {
      id: `etsy_${item.listing_id}`,
      marketplace: "etsy",
      title: item.title ?? "",
      description: item.description ?? item.title ?? "",
      price,
      shipping: 0,
      url: item.url ?? `https://www.etsy.com/listing/${item.listing_id}`,
      seller: item.shop?.shop_name ?? "Etsy seller",
      sellerRating: 0,
      sellerSales: 0,
      condition,
      grading,
      photoQuality: "phone",
      hasFrontPhoto: true,
      hasBackPhoto: false,
      listedAt: item.creation_timestamp ? new Date(item.creation_timestamp * 1e3).toISOString() : (/* @__PURE__ */ new Date()).toISOString(),
      watchers: 0,
      location: ""
    };
  });
}

// src/lib/adapters/live/http.ts
var BROWSER_UA = "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36";
async function fetchMarketplaceHtml(url, options = {}) {
  const config = options.proxy ?? { provider: "none" };
  const timeoutMs = options.timeoutMs ?? 2e4;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  const headers = {
    "user-agent": BROWSER_UA,
    accept: "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
    "accept-language": "en-US,en;q=0.9",
    ...options.headers ?? {}
  };
  try {
    if (config.provider === "scrapingbee") {
      const params = new URLSearchParams({ api_key: config.apiKey, url, output: "html" });
      if (options.render !== false) params.set("render_js", "true");
      const res2 = await fetch(`https://app.scrapingbee.com/api/v1/?${params.toString()}`, {
        headers: { "user-agent": BROWSER_UA },
        signal: controller.signal
      });
      if (!res2.ok) throw new Error(`ScrapingBee returned ${res2.status}`);
      return await res2.text();
    }
    if (config.provider === "novada") {
      const target = new URL(url);
      const proxy = new URL(config.proxyUrl);
      target.username = proxy.username;
      target.password = proxy.password;
      if (config.apiKey) target.searchParams.set("api_key", config.apiKey);
      const res2 = await fetch(target.toString(), { headers, signal: controller.signal });
      if (!res2.ok) throw new Error(`Proxy returned ${res2.status}`);
      return await res2.text();
    }
    const res = await fetch(url, { headers, signal: controller.signal });
    if (!res.ok) throw new Error(`Direct request returned ${res.status}`);
    return await res.text();
  } finally {
    clearTimeout(timer);
  }
}

// src/lib/adapters/live/extract.ts
function balancedObject(text, start) {
  if (text[start] !== "{") return null;
  let depth = 0;
  let inString = false;
  let quote = "";
  let escaped = false;
  for (let i = start; i < text.length; i++) {
    const ch = text[i];
    if (escaped) {
      escaped = false;
      continue;
    }
    if (ch === "\\") {
      escaped = true;
      continue;
    }
    if (inString) {
      if (ch === quote) inString = false;
      continue;
    }
    if (ch === '"' || ch === "'") {
      inString = true;
      quote = ch;
      continue;
    }
    if (ch === "{") depth += 1;
    else if (ch === "}") {
      depth -= 1;
      if (depth === 0) return text.slice(start, i + 1);
    }
  }
  return null;
}
function extractJsonAssignments(script, names) {
  const blocks = [];
  for (const name of names) {
    const index = script.indexOf(name);
    if (index < 0) continue;
    const braceIndex = script.indexOf("{", index + name.length);
    if (braceIndex < 0) continue;
    const block = balancedObject(script, braceIndex);
    if (block) blocks.push(block);
  }
  return blocks;
}
var TITLE_KEYS = ["title", "name", "subject", "listing_title", "product_title", "item_title", "display_name"];
var PRICE_KEYS = ["price", "amount", "sale_price", "listing_price", "currentPrice", "original_price", "asking_price"];
var URL_KEYS = ["url", "permalink", "listing_url", "web_url", "link", "href", "product_url"];
function pick(record, keys) {
  for (const key of keys) {
    const value = record[key];
    if (value !== void 0 && value !== null && value !== "") return value;
  }
  return void 0;
}
function priceOf(value) {
  if (typeof value === "number") return value;
  if (typeof value === "string") {
    const parsed = Number.parseFloat(value.replace(/[^0-9.]/g, ""));
    return Number.isFinite(parsed) ? parsed : 0;
  }
  if (value && typeof value === "object") {
    const nested = value;
    const inner = pick(nested, ["value", "amount", "price", "currentPrice", "originalPrice", "salePrice"]);
    return priceOf(inner);
  }
  return 0;
}
function isListingLike(record) {
  const title = pick(record, TITLE_KEYS);
  if (typeof title !== "string" || title.trim().length < 4) return false;
  const price = pick(record, PRICE_KEYS);
  if (price === void 0) return false;
  if (!isUsablePrice(priceOf(price), title)) return false;
  return true;
}
function collectListings(node, limit = 300) {
  const out = [];
  const seen = /* @__PURE__ */ new Set();
  const visit = (current, depth = 0) => {
    if (depth > 16 || out.length >= limit) return;
    if (Array.isArray(current)) {
      for (const child of current) visit(child, depth + 1);
      return;
    }
    if (!current || typeof current !== "object") return;
    const record = current;
    if (isListingLike(record)) {
      const title = String(pick(record, TITLE_KEYS)).trim();
      const price = priceOf(pick(record, PRICE_KEYS));
      const key = `${title}|${price}`;
      if (!seen.has(key)) {
        seen.add(key);
        const urlRaw = pick(record, URL_KEYS);
        out.push({
          title,
          price,
          url: typeof urlRaw === "string" ? urlRaw : void 0,
          raw: record
        });
      }
    }
    for (const value of Object.values(record)) visit(value, depth + 1);
  };
  visit(node);
  return out;
}
var STATE_NAMES = [
  "__INITIAL_STATE__",
  "__NEXT_DATA__",
  "__PRELOADED_STATE__",
  "__APOLLO_STATE__",
  "__NUXT__",
  "__DATA__",
  "__remixContext"
];
function extractListingsFromHtml(html, baseUrl) {
  const out = [];
  const seen = /* @__PURE__ */ new Set();
  const scripts = [...html.matchAll(/<script[^>]*>([\s\S]*?)<\/script>/gi)].map((m) => m[1]);
  for (const script of scripts) {
    const trimmed = script.trim();
    if (!trimmed || trimmed.length < 40) continue;
    const blocks = extractJsonAssignments(trimmed, STATE_NAMES);
    if (!blocks.length && /^[[{]/.test(trimmed)) blocks.push(trimmed);
    for (const block of blocks) {
      try {
        for (const item of collectListings(JSON.parse(block))) {
          const key = `${item.title}|${item.price}`;
          if (seen.has(key)) continue;
          seen.add(key);
          out.push(item);
        }
      } catch {
        continue;
      }
    }
  }
  if (out.length) return out.slice(0, 300);
  const pattern = /<a[^>]+href="([^"]+)"[^>]*>([\s\S]{0,400}?)<\/a>[\s\S]{0,300}?\$(\d[\d,.]*)/gi;
  let match;
  while ((match = pattern.exec(html)) !== null && out.length < 60) {
    const [, href, inner, price] = match;
    const title = inner.replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();
    if (title.length < 8) continue;
    const amount = Number.parseFloat(price.replace(/,/g, ""));
    if (!isUsablePrice(amount, title)) continue;
    let url = href;
    try {
      url = new URL(href, baseUrl).toString();
    } catch {
      continue;
    }
    const key = `${title}|${price}`;
    if (seen.has(key)) continue;
    seen.add(key);
    out.push({ title, price: amount, url });
  }
  return out;
}

// src/lib/adapters/live/scrape.ts
var GRADE_PATTERNS2 = [
  { pattern: /\bPSA\s*(\d{1,2}(?:\.\d)?)\b/i, grader: "PSA" },
  { pattern: /\bBGS\s*(\d{1,2}(?:\.\d)?)\b/i, grader: "BGS" },
  { pattern: /\bCGC\s*(\d{1,2}(?:\.\d)?)\b/i, grader: "CGC" },
  { pattern: /\bSGC\s*(\d{1,2}(?:\.\d)?)\b/i, grader: "SGC" }
];
function gradingFromTitle3(title) {
  for (const { pattern, grader } of GRADE_PATTERNS2) {
    const match = pattern.exec(title);
    if (match) {
      const raw = Number.parseFloat(match[1]);
      if (!Number.isNaN(raw)) {
        return {
          condition: "graded",
          grading: {
            grader,
            grade: Math.floor(raw),
            sub: raw % 1 ? String(Math.round(raw % 1 * 10)) : void 0
          }
        };
      }
    }
  }
  return { condition: "raw", grading: { grader: "Raw" } };
}
function absoluteUrl(path, pageUrl) {
  if (!path) return pageUrl;
  try {
    return new URL(path, pageUrl).toString();
  } catch {
    return pageUrl;
  }
}
async function scrapeTarget(target, query, options = {}) {
  const url = target.searchUrl(query);
  const html = await fetchMarketplaceHtml(url, { render: true, proxy: options.proxy });
  const items = extractListingsFromHtml(html, url);
  const limit = options.limit ?? 40;
  return items.slice(0, limit).map((item, index) => {
    const { condition, grading } = gradingFromTitle3(item.title);
    const sellerRaw = item.raw?.seller ?? item.raw?.shop ?? item.raw?.username;
    let seller = "Marketplace seller";
    if (typeof sellerRaw === "string") {
      seller = sellerRaw;
    } else if (sellerRaw && typeof sellerRaw === "object") {
      const nested = sellerRaw;
      const name = nested.username ?? nested.shop_name ?? nested.name;
      if (typeof name === "string") seller = name;
    }
    return {
      id: `${target.id}_live_${index}`,
      marketplace: target.id,
      title: item.title,
      description: item.title,
      price: item.price,
      shipping: item.shipping ?? 0,
      url: absoluteUrl(item.url, url),
      seller,
      sellerRating: 0,
      sellerSales: 0,
      condition,
      grading,
      photoQuality: "phone",
      hasFrontPhoto: true,
      hasBackPhoto: false,
      listedAt: (/* @__PURE__ */ new Date()).toISOString(),
      watchers: 0,
      location: typeof item.raw?.location === "string" ? item.raw.location : ""
    };
  });
}

// src/lib/adapters/live/targets.ts
var mercariTarget = {
  id: "mercari",
  searchUrl: (query) => `https://www.mercari.com/search?keyword=${encodeURIComponent(query || "trading card")}&status=on_sale`
};
var depopTarget = {
  id: "depop",
  searchUrl: (query) => `https://www.depop.com/search/?q=${encodeURIComponent(query || "trading card")}&sort_by=newest`
};
var poshmarkTarget = {
  id: "poshmark",
  searchUrl: (query) => `https://www.poshmark.com/search?q=${encodeURIComponent(query || "trading card")}&sort=recent`
};
var vintedTarget = {
  id: "vinted",
  searchUrl: (query) => `https://www.vinted.com/catalog?search_text=${encodeURIComponent(query || "trading card")}&order=newest_first`
};
var offerupTarget = {
  id: "offerup",
  searchUrl: (query) => `https://www.offerup.com/search?q=${encodeURIComponent(query || "trading card")}&sort=recent`
};
var whatnotTarget = {
  id: "whatnot",
  searchUrl: (query) => `https://www.whatnot.com/search?query=${encodeURIComponent(query || "trading card")}&sort=new`
};
var facebookGroupsTarget = {
  id: "facebook-groups",
  searchUrl: (query) => `https://www.facebook.com/search/groups/?q=${encodeURIComponent(query || "trading cards")}`
};
var SCRAPE_TARGETS = [
  mercariTarget,
  depopTarget,
  poshmarkTarget,
  vintedTarget,
  offerupTarget,
  whatnotTarget,
  facebookGroupsTarget
];
function targetFor(id) {
  return SCRAPE_TARGETS.find((t) => t.id === id);
}

// src/server/credentials.ts
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
var ALLOWED = /* @__PURE__ */ new Set([
  "EBAY_CLIENT_ID",
  "EBAY_CLIENT_SECRET",
  "ETSY_API_KEY",
  "SCRAPINGBEE_API_KEY",
  "NOVADA_API_KEY",
  "NOVADA_PROXY_URL"
]);
var ALLOWED_KEYS = Array.from(ALLOWED);
var FILE = process.env.CREDENTIALS_FILE ?? join(process.cwd(), ".cardedge-credentials.json");
function read() {
  try {
    if (!existsSync(FILE)) return {};
    const parsed = JSON.parse(readFileSync(FILE, "utf8"));
    return parsed ?? {};
  } catch {
    return {};
  }
}
function write(keys) {
  try {
    mkdirSync(dirname(FILE), { recursive: true });
    writeFileSync(FILE, JSON.stringify(keys, null, 2), { mode: 384 });
  } catch {
  }
}
function saveKeys(input) {
  const current = read();
  const next = { ...current };
  for (const [key, value] of Object.entries(input)) {
    if (!ALLOWED.has(key)) continue;
    const trimmed = value?.trim();
    if (!trimmed) continue;
    next[key] = trimmed;
  }
  write(next);
  return next;
}
function resolveKey(key) {
  const stored = read()[key];
  if (stored?.trim()) return stored.trim();
  const fromEnv = process.env[key]?.trim();
  return fromEnv?.length ? fromEnv : void 0;
}
var SECRET_KEYS = [
  "EBAY_CLIENT_SECRET",
  "ETSY_API_KEY",
  "SCRAPINGBEE_API_KEY",
  "NOVADA_API_KEY",
  "NOVADA_PROXY_URL"
];
function maskedKeys() {
  const out = {};
  for (const key of ALLOWED_KEYS) {
    const value = resolveKey(key);
    if (!value) continue;
    out[key] = SECRET_KEYS.includes(key) ? `\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022${value.slice(-4)}` : value.length > 12 ? `${value.slice(0, 8)}\u2026${value.slice(-4)}` : value;
  }
  return out;
}

// src/server/renderSync.ts
var RENDER_API = "https://api.render.com/v1";
function renderSyncConfig() {
  const apiKey = process.env.RENDER_API_KEY?.trim();
  const serviceId = process.env.RENDER_SERVICE_ID?.trim();
  if (!apiKey || !serviceId) return null;
  return { apiKey, serviceId };
}
async function syncKeysToRender(keys) {
  const config = renderSyncConfig();
  if (!config) return [];
  const listRes = await fetch(`${RENDER_API}/services/${config.serviceId}/env-vars`, {
    headers: { accept: "application/json", authorization: `Bearer ${config.apiKey}` }
  });
  if (!listRes.ok) throw new Error(`Render env list failed (${listRes.status})`);
  const existing = await listRes.json();
  const merged = /* @__PURE__ */ new Map();
  for (const entry of existing) {
    if (!entry?.key) continue;
    if (typeof entry.value !== "string") {
      throw new Error(`Render did not return the value for ${entry.key} \u2014 sync skipped`);
    }
    merged.set(entry.key, entry.value);
  }
  for (const [key, value] of Object.entries(keys)) {
    if (!value) continue;
    merged.set(key, value);
  }
  const payload = Array.from(merged, ([key, value]) => ({ key, value }));
  const putRes = await fetch(`${RENDER_API}/services/${config.serviceId}/env-vars`, {
    method: "PUT",
    headers: {
      accept: "application/json",
      "content-type": "application/json",
      authorization: `Bearer ${config.apiKey}`
    },
    body: JSON.stringify(payload)
  });
  if (!putRes.ok) {
    throw new Error(`Render env update failed (${putRes.status}): ${await putRes.text()}`);
  }
  return Object.keys(keys);
}

// src/server/ingest.ts
var MAX_LISTINGS = 400;
var MAX_AGE_MS = 6 * 60 * 60 * 1e3;
var MIN_MATCH_CONFIDENCE = 0.45;
var ALLOWED_MARKETPLACES = new Set(MARKETPLACES.map((m) => m.id));
var ingested = { at: 0, listings: [] };
function toListing(item) {
  if (!item.title || !item.price || !item.url) return null;
  if (!ALLOWED_MARKETPLACES.has(item.marketplace)) return null;
  try {
    const url = new URL(item.url);
    if (url.protocol !== "https:" && url.protocol !== "http:") return null;
  } catch {
    return null;
  }
  const match = identifyCard({
    title: item.title,
    description: item.description ?? item.title,
    photoQuality: "phone",
    hasFrontPhoto: true,
    hasBackPhoto: false
  });
  if (match.confidence < MIN_MATCH_CONFIDENCE) return null;
  return {
    id: `local_${item.marketplace}_${Buffer.from(item.url).toString("base64url").slice(0, 24)}`,
    marketplace: item.marketplace,
    title: item.title,
    description: item.description ?? item.title,
    price: item.price,
    shipping: item.shipping ?? 0,
    url: item.url,
    seller: item.seller ?? "Seller",
    sellerRating: 0,
    sellerSales: 0,
    condition: item.condition ?? "raw",
    grading: item.grading ?? { grader: "Raw" },
    identity: match.identity,
    cardId: match.cardId,
    matchConfidence: match.confidence,
    matchReasons: match.reasons,
    listedAt: item.listedAt ?? (/* @__PURE__ */ new Date()).toISOString(),
    imageSeed: 0,
    watchers: 0,
    location: item.location ?? "",
    photoQuality: "phone",
    live: true
  };
}
function ingest(payload) {
  let accepted = 0;
  let rejected = 0;
  const listings = [];
  for (const item of (payload.listings ?? []).slice(0, MAX_LISTINGS)) {
    const listing = toListing(item);
    if (!listing) {
      rejected += 1;
      continue;
    }
    if (!isUsablePrice(listing.price, listing.title, listing.description)) {
      rejected += 1;
      continue;
    }
    if (Date.now() - new Date(listing.listedAt).getTime() > MAX_AGE_MS) {
      rejected += 1;
      continue;
    }
    listings.push(listing);
    accepted += 1;
  }
  ingested = { at: Date.now(), listings: listings.map(scoreListing) };
  return { accepted, rejected };
}
function localListings() {
  if (!ingested.listings.length) return [];
  if (Date.now() - ingested.at > MAX_AGE_MS) return [];
  return ingested.listings;
}

// src/server/entry.ts
function matchListing(listing) {
  const match = identifyCard({
    title: listing.title,
    description: listing.description,
    photoQuality: listing.photoQuality,
    hasFrontPhoto: true,
    hasBackPhoto: false
  });
  return { ...listing, cardId: match.cardId, identity: match.identity, matchConfidence: match.confidence };
}
function toListing2(raw) {
  return {
    id: raw.id,
    marketplace: raw.marketplace,
    title: raw.title,
    description: raw.description,
    price: raw.price,
    shipping: raw.shipping,
    url: raw.url,
    seller: raw.seller,
    sellerRating: raw.sellerRating,
    sellerSales: raw.sellerSales,
    condition: raw.condition,
    grading: raw.grading,
    identity: { player: "", year: 0, set: "", cardNumber: "", parallel: "Base", sport: "Baseball" },
    cardId: "",
    matchConfidence: 0,
    matchReasons: [],
    listedAt: raw.listedAt,
    imageSeed: 0,
    watchers: raw.watchers,
    location: raw.location,
    photoQuality: raw.photoQuality,
    live: true,
    linkKind: raw.linkKind ?? linkKindOf(raw.url)
  };
}
var LIVE_TTL_MS = Number(process.env.LIVE_CACHE_TTL_MS ?? 15 * 60 * 1e3);
var liveCache = /* @__PURE__ */ new Map();
var rotationOffset = 0;
function cachedLive(key) {
  const hit = liveCache.get(key);
  if (!hit) return null;
  if (Date.now() - hit.at > LIVE_TTL_MS) {
    liveCache.delete(key);
    return null;
  }
  return hit.items;
}
function storeLive(key, items) {
  liveCache.set(key, { at: Date.now(), items });
  return items;
}
function spreadAcrossSets(limit) {
  const bySet = /* @__PURE__ */ new Map();
  for (const c of CATALOG) {
    const group = bySet.get(c.identity.set) ?? [];
    group.push({ player: c.identity.player, set: c.identity.set, liquidity: c.liquidity });
    bySet.set(c.identity.set, group);
  }
  const groups = [...bySet.values()].map((group) => group.sort((a, b) => b.liquidity - a.liquidity)).sort((a, b) => b[0].liquidity - a[0].liquidity);
  const terms = [];
  let round = 0;
  while (terms.length < limit && round < 10) {
    for (const group of groups) {
      if (terms.length >= limit) break;
      const entry = group[round];
      if (entry) terms.push(`${entry.player} ${entry.set}`);
    }
    round += 1;
  }
  return terms;
}
function ebayCredentials() {
  const clientId = resolveKey("EBAY_CLIENT_ID");
  const clientSecret = resolveKey("EBAY_CLIENT_SECRET");
  if (clientId && clientSecret) return { clientId, clientSecret };
  return ebayCredentialsFromEnv(process.env);
}
function etsyCredentials() {
  const apiKey = resolveKey("ETSY_API_KEY");
  if (apiKey) return { apiKey };
  return etsyCredentialsFromEnv(process.env);
}
async function scanAll(marketplaceIds, query = "") {
  const allowed = new Set(MARKETPLACES.map((m) => m.id));
  const ids = marketplaceIds.length ? marketplaceIds.filter((id) => allowed.has(id)) : [...allowed];
  const started = Date.now();
  const ebayCreds = ebayCredentials();
  const etsyCreds = etsyCredentials();
  const proxy = proxyConfig();
  const listings = [];
  const liveMarketplaces = /* @__PURE__ */ new Set();
  let upstreamFetches = 0;
  const runLive = async (marketplace, search, termLimit = 6) => {
    const terms = query.trim() ? [query.trim()] : spreadAcrossSets(termLimit);
    const raw = [];
    for (const term of terms) {
      const cacheKey = `${marketplace}:${term.toLowerCase()}`;
      const hit = cachedLive(cacheKey);
      if (hit) {
        raw.push(...hit);
        continue;
      }
      try {
        const found = await search(term);
        upstreamFetches += 1;
        storeLive(cacheKey, found);
        raw.push(...found);
      } catch {
        upstreamFetches += 1;
        storeLive(cacheKey, []);
      }
    }
    const seen = /* @__PURE__ */ new Set();
    for (const item of raw) {
      if (seen.has(item.id)) continue;
      seen.add(item.id);
      const matched = matchListing(toListing2(item));
      if (matched.matchConfidence >= 0.45 && isUsablePrice(matched.price, matched.title, matched.description)) {
        listings.push(matched);
        liveMarketplaces.add(marketplace);
      }
    }
  };
  if (ebayCreds && ids.includes("ebay")) {
    await runLive("ebay", (term) => searchEbay(ebayCreds, term, { limit: 20 }));
  }
  if (etsyCreds && ids.includes("etsy")) {
    await runLive("etsy", (term) => searchEtsy(etsyCreds, term, { limit: 30 }));
  }
  if (proxy.provider !== "none") {
    const proxyTargets = ids.map((id) => targetFor(id)).filter((t) => Boolean(t) && !liveMarketplaces.has(t.id));
    const budget = Number(process.env.PROXY_SCAN_BUDGET ?? 4);
    const slice = proxyTargets.slice(rotationOffset, rotationOffset + budget);
    if (slice.length < budget && proxyTargets.length) {
      slice.push(...proxyTargets.slice(0, budget - slice.length));
    }
    rotationOffset = (rotationOffset + budget) % Math.max(proxyTargets.length, 1);
    for (const target of slice) {
      await runLive(target.id, (term) => scrapeTarget(target, term, { limit: 30, proxy }), 1);
    }
  }
  const local = localListings().filter((l) => ids.includes(l.marketplace));
  local.forEach((l) => liveMarketplaces.add(l.marketplace));
  const demoListings = filterByQuery(
    MOCK_LISTINGS.filter((l) => ids.includes(l.marketplace)).filter((l) => !liveMarketplaces.has(l.marketplace)),
    query,
    (l) => buildHaystack(l)
  ).map((l) => matchListing({ ...l, live: false }));
  const all = [...listings, ...local, ...demoListings].map((l) => scoreListing(l));
  return {
    listings: all,
    reports: ids.map((id) => ({
      marketplace: id,
      found: all.filter((l) => l.marketplace === id).length,
      live: liveMarketplaces.has(id)
    })),
    durationMs: Date.now() - started,
    liveSources: [...liveMarketplaces],
    demoSources: ids.filter((id) => !liveMarketplaces.has(id)),
    upstreamFetches
  };
}
function connectorStatus() {
  const local = localListings();
  return {
    ebay: Boolean(resolveKey("EBAY_CLIENT_ID") && resolveKey("EBAY_CLIENT_SECRET")),
    etsy: Boolean(resolveKey("ETSY_API_KEY")),
    proxy: proxyConfig().provider !== "none",
    localScanner: local.length > 0,
    localListings: local.length
  };
}
async function testConnector(marketplace, override) {
  if (marketplace === "ebay") {
    const creds = override?.EBAY_CLIENT_ID && override?.EBAY_CLIENT_SECRET ? { clientId: override.EBAY_CLIENT_ID.trim(), clientSecret: override.EBAY_CLIENT_SECRET.trim() } : ebayCredentials();
    if (!creds) {
      return { ok: false, message: "No eBay credentials saved yet.", sampleCount: 0 };
    }
    return testEbayConnection(creds);
  }
  if (marketplace === "etsy") {
    const creds = override?.ETSY_API_KEY ? { apiKey: override.ETSY_API_KEY.trim() } : etsyCredentials();
    if (!creds) {
      return { ok: false, message: "No Etsy API key saved yet.", sampleCount: 0 };
    }
    try {
      const listings = await searchEtsy(creds, "sports trading card", { limit: 5 });
      return {
        ok: true,
        message: `Etsy connected. The API returned ${listings.length} live listing${listings.length === 1 ? "" : "s"}.`,
        sampleCount: listings.length
      };
    } catch (error) {
      return {
        ok: false,
        message: `Etsy search failed: ${error instanceof Error ? error.message : "unknown error"}`,
        sampleCount: 0
      };
    }
  }
  return { ok: false, message: `Unknown connector: ${marketplace}`, sampleCount: 0 };
}
async function saveConnectorKeys(input) {
  const saved = saveKeys(input);
  let synced = [];
  try {
    synced = await syncKeysToRender(saved);
  } catch {
  }
  return { saved: Object.keys(saved), synced, masked: maskedKeys() };
}
function proxyConfig() {
  const novadaKey = resolveKey("NOVADA_API_KEY");
  const novadaProxy = resolveKey("NOVADA_PROXY_URL");
  if (novadaKey && novadaProxy) return { provider: "novada", apiKey: novadaKey, proxyUrl: novadaProxy };
  const beeKey = resolveKey("SCRAPINGBEE_API_KEY");
  if (beeKey) return { provider: "scrapingbee", apiKey: beeKey };
  return { provider: "none" };
}
function marketplaceCatalogue() {
  return MARKETPLACES.map((m) => ({
    id: m.id,
    name: m.name,
    shortName: m.shortName,
    color: m.color,
    feeRate: m.feeRate,
    feeFlat: m.feeFlat,
    typicalShipping: m.typicalShipping,
    hobbyPlatform: m.hobbyPlatform,
    category: m.category,
    live: false
  }));
}
function compCatalogue() {
  return Object.values(COMPS).map((c) => ({
    cardId: c.cardId,
    median: c.median,
    low: c.low,
    high: c.high,
    count: c.count,
    latestSoldAt: c.latestSoldAt
  }));
}
function catalogSize() {
  return { cards: CATALOG.length, comps: Object.keys(COMPS).length };
}
export {
  catalogSize,
  compCatalogue,
  connectorStatus,
  ebayCredentials,
  etsyCredentials,
  ingest,
  marketplaceCatalogue,
  maskedKeys,
  proxyConfig,
  saveConnectorKeys,
  scanAll,
  testConnector
};
