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
  card("r1-verstappen-23-topps", "Max Verstappen", 2023, "Topps", "100", "Base", "Racing", 175, { "PSA 10": 520, "PSA 9": 230 }, 42)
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
        currency: "USD"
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

// src/lib/ai.ts
var SET_KEYWORDS = [
  { token: "prizm", set: "Prizm" },
  { token: "optic", set: "Optic" },
  { token: "donruss", set: "Donruss" },
  { token: "topps", set: "Topps" },
  { token: "projected", set: "Projected" },
  { token: "uda", set: "Upper Deck" },
  { token: "upper deck", set: "Upper Deck" },
  { token: "chronicles", set: "Chronicles" },
  { token: "diamond", set: "Diamond" },
  { token: "prospect", set: "Prospect" },
  { token: "absolute", set: "Absolute" },
  { token: "flawless", set: "Flawless" }
];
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
  const playerHit = haystack.includes(player) || tokens.includes(surname) || firstName.length > 3 && haystack.includes(firstName);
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
    return { card: card2, s, confidence };
  }).sort((a, b) => b.confidence - a.confidence);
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
function weightedCardPick(rng) {
  const weights = CATALOG.map((c) => c.liquidity);
  const total = weights.reduce((a, b) => a + b, 0);
  let r = rng() * total;
  for (let i = 0; i < CATALOG.length; i++) {
    r -= weights[i];
    if (r <= 0) return CATALOG[i];
  }
  return CATALOG[0];
}
function priceRatioFor(marketplace, rng, condition) {
  const hobby = MARKETPLACE_MAP[marketplace].hobbyPlatform;
  if (hobby) {
    const base2 = condition === "graded" ? 0.78 + rng() * 0.42 : 0.62 + rng() * 0.55;
    return base2;
  }
  const base = condition === "graded" ? 0.22 + rng() * 0.62 : 0.16 + rng() * 0.55;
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
      const card2 = weightedCardPick(rng);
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
      const comp = COMPS[compKey(card2.id, gk)];
      const ratio = priceRatioFor(marketplace.id, rng, isGraded ? "graded" : "raw");
      const ask = Math.max(4, Math.round(comp.median * ratio));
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
      const daysAgo = Math.floor(rng() * 21);
      const hoursAgo = Math.floor(rng() * 24);
      listings.push({
        id: `lst_${marketplace.id}_${counter}`,
        marketplace: marketplace.id,
        title,
        description,
        price: ask,
        shipping,
        url: `https://${marketplace.id}.example.com/listing/${counter}`,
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
        photoQuality: scan.photoQuality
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
    score: Math.round(score * 100) / 100
  };
}

// src/lib/normalize.ts
function normalizeText(value) {
  return value.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9\s]/g, " ").replace(/\s+/g, " ").trim();
}
function matchesTokens(haystack, query) {
  const q = normalizeText(query);
  if (!q) return true;
  const hay = normalizeText(haystack);
  return q.split(/\s+/).every((token) => hay.includes(token));
}

// src/server/entry.ts
async function scanAll(marketplaceIds, query = "") {
  const allowed = new Set(MARKETPLACES.map((m) => m.id));
  const ids = marketplaceIds.length ? marketplaceIds.filter((id) => allowed.has(id)) : [...allowed];
  const started = Date.now();
  const listings = MOCK_LISTINGS.filter((l) => ids.includes(l.marketplace)).filter(
    (l) => matchesTokens(
      `${l.title} ${l.identity.player} ${l.identity.set} ${l.identity.cardNumber} ${l.identity.parallel}`,
      query
    )
  ).map((l) => {
    const match = identifyCard({
      title: l.title,
      description: l.description,
      photoQuality: l.photoQuality,
      hasFrontPhoto: true,
      hasBackPhoto: false
    });
    return scoreListing({ ...l, cardId: match.cardId, identity: match.identity, matchConfidence: match.confidence });
  });
  return {
    listings,
    reports: ids.map((id) => ({ marketplace: id, found: listings.filter((l) => l.marketplace === id).length })),
    durationMs: Date.now() - started
  };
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
  marketplaceCatalogue,
  scanAll
};
