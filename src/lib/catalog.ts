import { CardIdentity, Comps, Sport } from '@/src/types';

export interface CatalogCard {
  id: string;
  identity: CardIdentity;
  /** Recent sold median for a raw copy. */
  rawComp: number;
  /** Graded sold medians keyed by grader-grade. */
  gradedComps: Record<string, number>;
  /** How liquid the card is (0-100); drives confidence and resale velocity. */
  liquidity: number;
}

function card(
  id: string,
  player: string,
  year: number,
  set: string,
  cardNumber: string,
  parallel: string,
  sport: Sport,
  rawComp: number,
  gradedComps: Record<string, number>,
  liquidity: number
): CatalogCard {
  return { id, identity: { player, year, set, cardNumber, parallel, sport }, rawComp, gradedComps, liquidity };
}

export const CATALOG: CatalogCard[] = [
  card('s1-mbappe-23-prizm', 'Kylian Mbappé', 2023, 'Panini Prizm', '150', 'Base', 'Soccer', 480, { 'PSA 10': 1650, 'PSA 9': 620, 'BGS 9.5': 1450 }, 88),
  card('s1-mbappe-22-futura', 'Kylian Mbappé', 2022, 'Panini Donruss Optic', '101', 'Base', 'Soccer', 210, { 'PSA 10': 780, 'PSA 9': 320, 'BGS 9.5': 690 }, 82),
  card('s1-haaland-23-prizm', 'Erling Haaland', 2023, 'Panini Prizm', '130', 'Base', 'Soccer', 395, { 'PSA 10': 1420, 'PSA 9': 540, 'BGS 9.5': 1180 }, 85),
  card('s1-bellingham-23-prizm', 'Jude Bellingham', 2023, 'Panini Prizm', '170', 'Base', 'Soccer', 610, { 'PSA 10': 2250, 'PSA 9': 880, 'BGS 9.5': 1980 }, 90),
  card('s1-vini-21-futura', 'Vinícius Júnior', 2021, 'Panini Donruss Optic', '130', 'Base', 'Soccer', 165, { 'PSA 10': 540, 'PSA 9': 240 }, 70),
  card('s1-messi-23-prizm', 'Lionel Messi', 2023, 'Panini Prizm', '140', 'Base', 'Soccer', 290, { 'PSA 10': 980, 'PSA 9': 380 }, 78),

  card('b1-jokic-23-prizm', 'Nikola Jokić', 2023, 'Panini Prizm', '220', 'Base', 'Basketball', 350, { 'PSA 10': 1250, 'PSA 9': 500, 'BGS 9.5': 1090 }, 80),
  card('b1-jokic-22-prizm-r', 'Nikola Jokić', 2022, 'Panini Prizm', '220', 'Rated Rookie', 'Basketball', 820, { 'PSA 10': 2900, 'PSA 9': 1150, 'BGS 9.5': 2450 }, 88),
  card('b1-wemby-23-prizm', 'Victor Wembanyama', 2023, 'Panini Prizm', '285', 'Base', 'Basketball', 540, { 'PSA 10': 2100, 'PSA 9': 760, 'BGS 9.5': 1720 }, 92),
  card('b1-tatum-23-prizm', 'Jayson Tatum', 2023, 'Panini Prizm', '102', 'Base', 'Basketball', 190, { 'PSA 10': 640, 'PSA 9': 250 }, 68),
  card('b1-curry-23-prizm', 'Stephen Curry', 2023, 'Panini Prizm', '108', 'Base', 'Basketball', 210, { 'PSA 10': 720, 'PSA 9': 280 }, 66),
  card('b1-leBron-23-prizm', 'LeBron James', 2023, 'Panini Prizm', '150', 'Base', 'Basketball', 265, { 'PSA 10': 810, 'PSA 9': 330, 'BGS 9.5': 700 }, 72),
  card('b1-durant-23-prizm', 'Kevin Durant', 2023, 'Panini Prizm', '155', 'Base', 'Basketball', 225, { 'PSA 10': 700, 'PSA 9': 260 }, 62),
  card('b1-jackson-23-prizm', 'Anthony Edwards', 2023, 'Panini Prizm', '215', 'Base', 'Basketball', 310, { 'PSA 10': 1050, 'PSA 9': 400 }, 84),

  card('bs1-oola-21-topps', 'Shohei Ohtani', 2021, 'Topps Projected', '100', 'Base', 'Baseball', 180, { 'PSA 10': 1450, 'PSA 9': 520 }, 75),
  card('bs1-trout-21-topps', 'Mike Trout', 2021, 'Topps Projected', '100', 'Base', 'Baseball', 240, { 'PSA 10': 1150, 'PSA 9': 460 }, 74),
  card('bs1-betts-23-prizm', 'Mookie Betts', 2023, 'Panini Prizm', '150', 'Base', 'Baseball', 420, { 'PSA 10': 1350, 'PSA 9': 520, 'BGS 9.5': 1180 }, 80),
  card('bs1-gunnar-23-prizm', 'Gunnar Henderson', 2023, 'Panini Prizm', '150', 'Base', 'Baseball', 890, { 'PSA 10': 3400, 'PSA 9': 1280, 'BGS 9.5': 2900 }, 94),
  card('bs1-judge-22-prizm', 'Aaron Judge', 2022, 'Panini Prizm', '150', 'Base', 'Baseball', 330, { 'PSA 10': 990, 'PSA 9': 380 }, 70),
  card('bs1-fernandez-21-prizm', 'Fernando Tatis Jr.', 2021, 'Panini Prizm', '150', 'Base', 'Baseball', 520, { 'PSA 10': 1720, 'PSA 9': 600 }, 78),

  card('f1-brady-22-prizm', 'Tom Brady', 2022, 'Panini Prizm', '137', 'Base', 'Football', 285, { 'PSA 10': 990, 'PSA 9': 380 }, 70),
  card('f1-mahomes-22-prizm', 'Patrick Mahomes', 2022, 'Panini Prizm', '144', 'Base', 'Football', 340, { 'PSA 10': 1180, 'PSA 9': 440 }, 74),
  card('f1-lamar-22-prizm', 'Lamar Jackson', 2022, 'Panini Prizm', '136', 'Base', 'Football', 260, { 'PSA 10': 830, 'PSA 9': 330 }, 66),
  card('f1-gibbs-23-prizm', 'Jalen Hurts', 2023, 'Panini Prizm', '150', 'Base', 'Football', 175, { 'PSA 10': 520, 'PSA 9': 220 }, 58),

  card('h1-mcdavid-23-uda', 'Connor McDavid', 2023, 'Upper Deck 2022-23', '299', 'Base', 'Hockey', 195, { 'PSA 10': 590, 'PSA 9': 240 }, 58),
  card('h1-chesley-23-uda', 'Cale Fleury', 2023, 'Upper Deck 2022-23', '299', 'Base', 'Hockey', 155, { 'PSA 10': 450, 'PSA 9': 195 }, 52),
  card('h1-crosby-23-uda', 'Sidney Crosby', 2023, 'Upper Deck 2022-23', '321', 'Base', 'Hockey', 320, { 'PSA 10': 940, 'PSA 9': 390 }, 64),

  card('w1-cody-23-topps', 'Cody Rhodes', 2023, 'Topps', '100', 'Base', 'Wrestling', 120, { 'PSA 10': 380, 'PSA 9': 165 }, 48),
  card('w1-beck-23-topps', 'Beck', 2023, 'Topps', '150', 'Base', 'Wrestling', 95, { 'PSA 10': 290, 'PSA 9': 130 }, 40),

  card('m1-conor-21-topps', 'Conor McGregor', 2021, 'Topps', '100', 'Base', 'MMA', 140, { 'PSA 10': 430, 'PSA 9': 190 }, 44),
  card('r1-verstappen-23-topps', 'Max Verstappen', 2023, 'Topps', '100', 'Base', 'Racing', 175, { 'PSA 10': 520, 'PSA 9': 230 }, 42),

  // --- Non-Prizm sets -------------------------------------------------------
  // The catalog intentionally spreads across brands so scans do not collapse
  // onto a single product line. Prizm is popular, but it is only one of many.
  card('s1-haaland-22-optic', 'Erling Haaland', 2022, 'Panini Donruss Optic', '101', 'Base', 'Soccer', 225, { 'PSA 10': 820, 'PSA 9': 330 }, 76),
  card('s1-vini-23-contenders', 'Vinícius Júnior', 2023, 'Panini Contenders', '1', 'Base', 'Soccer', 140, { 'PSA 10': 560, 'PSA 9': 240 }, 62),
  card('s1-bellingham-22-contenders', 'Jude Bellingham', 2022, 'Panini Contenders', '1', 'Base', 'Soccer', 260, { 'PSA 10': 980, 'PSA 9': 410 }, 68),
  card('s1-messi-21-chronicles', 'Lionel Messi', 2021, 'Panini Chronicles', '1', 'Base', 'Soccer', 175, { 'PSA 10': 700, 'PSA 9': 290 }, 58),
  card('s1-mbappe-23-ua', 'Kylian Mbappé', 2023, 'Panini Elite', '150', 'Base', 'Soccer', 155, { 'PSA 10': 600, 'PSA 9': 250 }, 60),

  card('b1-wemby-23-contenders', 'Victor Wembanyama', 2023, 'Panini Contenders', '1', 'Base', 'Basketball', 480, { 'PSA 10': 1850, 'PSA 9': 660 }, 80),
  card('b1-jokic-23-chrome', 'Nikola Jokić', 2023, 'Topps Chrome', '111', 'Base', 'Basketball', 230, { 'PSA 10': 780, 'PSA 9': 310 }, 64),
  card('b1-jackson-23-contenders', 'Anthony Edwards', 2023, 'Panini Contenders', '1', 'Base', 'Basketball', 245, { 'PSA 10': 900, 'PSA 9': 360 }, 66),
  card('b1-curry-22-flawless', 'Stephen Curry', 2022, 'Panini Flawless', '30', 'Base', 'Basketball', 300, { 'PSA 10': 1100, 'PSA 9': 430 }, 60),
  card('b1-tatum-23-ua', 'Jayson Tatum', 2023, 'Panini Elite', '150', 'Base', 'Basketball', 145, { 'PSA 10': 520, 'PSA 9': 220 }, 55),
  card('b1-durant-22-prizm-r', 'Kevin Durant', 2022, 'Panini Prizm', '155', 'Rated Rookie', 'Basketball', 480, { 'PSA 10': 1700, 'PSA 9': 640 }, 74),

  card('bs1-oola-23-projected', 'Shohei Ohtani', 2023, 'Topps Projected', '100', 'Base', 'Baseball', 165, { 'PSA 10': 1250, 'PSA 9': 460 }, 72),
  card('bs1-judge-23-bowman', 'Aaron Judge', 2023, 'Bowman Chrome', '150', 'Base', 'Baseball', 245, { 'PSA 10': 850, 'PSA 9': 340 }, 66),
  card('bs1-trout-22-chrome', 'Mike Trout', 2022, 'Topps Chrome', '100', 'Base', 'Baseball', 210, { 'PSA 10': 990, 'PSA 9': 400 }, 64),
  card('bs1-gunnar-24-bowman', 'Gunnar Henderson', 2024, 'Bowman', '150', 'Base', 'Baseball', 320, { 'PSA 10': 1200, 'PSA 9': 470 }, 70),
  card('bs1-fernandez-23-chrome', 'Fernando Tatis Jr.', 2023, 'Topps Chrome', '150', 'Base', 'Baseball', 265, { 'PSA 10': 930, 'PSA 9': 370 }, 62),

  card('f1-mahomes-23-contenders', 'Patrick Mahomes', 2023, 'Panini Contenders', '1', 'Base', 'Football', 235, { 'PSA 10': 850, 'PSA 9': 330 }, 62),
  card('f1-brady-23-contenders', 'Tom Brady', 2023, 'Panini Contenders', '1', 'Base', 'Football', 190, { 'PSA 10': 680, 'PSA 9': 270 }, 58),
  card('f1-lamar-23-prizm-r', 'Lamar Jackson', 2023, 'Panini Prizm', '136', 'Rated Rookie', 'Football', 520, { 'PSA 10': 1900, 'PSA 9': 720 }, 74),
  card('f1-hurts-22-prizm-r', 'Jalen Hurts', 2022, 'Panini Prizm', '150', 'Rated Rookie', 'Football', 430, { 'PSA 10': 1500, 'PSA 9': 580 }, 70),

  card('h1-crosby-23-ua24', 'Sidney Crosby', 2023, 'Upper Deck 2023-24', '321', 'Base', 'Hockey', 275, { 'PSA 10': 820, 'PSA 9': 340 }, 60),

  card('w1-beck-24-topps', 'Beck', 2024, 'Topps', '100', 'Base', 'Wrestling', 110, { 'PSA 10': 340, 'PSA 9': 155 }, 46),
  card('m1-conor-22-topps', 'Conor McGregor', 2022, 'Topps', '100', 'Base', 'MMA', 155, { 'PSA 10': 470, 'PSA 9': 210 }, 42),
  card('r1-verstappen-22-topps', 'Max Verstappen', 2022, 'Topps', '100', 'Base', 'Racing', 185, { 'PSA 10': 550, 'PSA 9': 245 }, 44),
];

export const CATALOG_MAP: Record<string, CatalogCard> = CATALOG.reduce(
  (acc, c) => {
    acc[c.id] = c;
    return acc;
  },
  {} as Record<string, CatalogCard>
);

/** Deterministic pseudo-random generator so the mock market is stable between renders. */
export function mulberry32(seed: number) {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function compKey(cardId: string, gradeKey: string): string {
  return `${cardId}|${gradeKey}`;
}

export function buildComps(cards: CatalogCard[]): Record<string, Comps> {
  const rng = mulberry32(20240517);
  const out: Record<string, Comps> = {};
  const now = Date.now();

  cards.forEach((c) => {
    const gradeKeys = ['Raw', ...Object.keys(c.gradedComps)];
    gradeKeys.forEach((gk) => {
      const median = gk === 'Raw' ? c.rawComp : c.gradedComps[gk];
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
        latestSoldAt: new Date(now - daysAgo * 86400000).toISOString(),
        currency: 'USD',
        // These are reference estimates from the built-in catalog, not real
        // sold listings — the UI has to label them as estimates.
        source: 'catalog-estimate',
      };
    });
  });

  return out;
}

export const COMPS = buildComps(CATALOG);

export function gradeKeyFor(condition: 'raw' | 'graded', grader: string, grade?: number, sub?: string): string {
  if (condition === 'raw') return 'Raw';
  if (sub) return `${grader} ${grade}.${sub}`;
  return `${grader} ${grade}`;
}
