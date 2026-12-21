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
