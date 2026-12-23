import { CATALOG, CATALOG_MAP, COMPS, compKey, gradeKeyFor, mulberry32, CatalogCard } from '@/src/lib/catalog';
import { identifyCard, RawScan } from '@/src/lib/ai';
import { MARKETPLACES, MARKETPLACE_MAP } from '@/src/constants/marketplaces';
import { marketplaceSearchUrl } from '@/src/lib/marketplaceLinks';
import { Grading, Listing, MarketplaceId } from '@/src/types';

const SELLERS = [
  'card_sam_92', 'mikes_sports', 'thebrickyard', 'grail_hunter88', 'tj.collects',
  'rookie_ronny', 'baseballbilly', 'packmecardz', 'vintage_vince', 'the_swap_spot',
  'collectorsden', 'slapshopped', 'mari_vintage', 'noahcards', 'sleeve_slick',
  'dadscloset', 'hoop_house', 'pitcher_pete', 'heatcheck_hero', 'cfc_coach',
];

const LOCATIONS = [
  'Austin, TX', 'Phoenix, AZ', 'Columbus, OH', 'Tampa, FL', 'Raleigh, NC',
  'Madison, WI', 'Boise, ID', 'Akron, OH', 'Mobile, AL', 'Reno, NV',
  'Erie, PA', 'Fresno, CA', 'Toledo, OH', 'Provo, UT', 'Salem, MA',
];

const DESCRIPTIONS = [
  'Pulled from a pack, moving collection. Ships in a penny sleeve and a toploader.',
  'Selling off my duplicates. Will combine shipping if you grab more than one.',
  'Clean copy, no creases. Photo was taken with my phone in natural light.',
  'Upgraded my card so this one needs a home. Timely shipping guaranteed.',
  'Part of a big trade lot. Price is firm but I can do a little better in person.',
  'Includes a bonus card if you buy today. Message me with questions.',
];

function richnessFor(marketplace: string, rng: () => number): 0 | 1 | 2 {
  if (marketplace === 'ebay' || marketplace === 'myslabs' || marketplace === 'comc' || marketplace === 'tcgplayer') {
    return rng() < 0.75 ? 2 : 1;
  }
  if (marketplace === 'whatnot' || marketplace === 'cardmarket' || marketplace === 'goldin') {
    return rng() < 0.5 ? 2 : 1;
  }
  if (marketplace === 'facebook-groups' || marketplace === 'fanatics-collect' || marketplace === 'amazon') {
    return rng() < 0.6 ? 1 : 0;
  }
  return rng() < 0.35 ? 2 : rng() < 0.75 ? 1 : 0;
}

function buildTitle(
  style: MarketplaceId,
  richness: 0 | 1 | 2,
  identity: { player: string; year: number; set: string; cardNumber: string; parallel: string },
  condition: 'raw' | 'graded',
  gradeText: string
): string {
  const { player, year, set, cardNumber, parallel } = identity;
  const shortSet = set.replace(/Panini |Upper Deck |Donruss /g, '').replace(/\d{4}-\d{2}/g, '').trim();

  switch (style) {
    case 'ebay':
      return `${year} ${set} ${player} #${cardNumber} ${parallel}${condition === 'graded' ? ` ${gradeText}` : ''}`;
    case 'mercari':
      return richness === 0
        ? `${player} card`
        : richness === 1
          ? `${year} ${player} ${shortSet}`
          : `${year} ${player} ${shortSet} #${cardNumber}${condition === 'graded' ? ` ${gradeText}` : ''}`;
    case 'depop':
      return richness === 0
        ? `${player} trading card`
        : richness === 1
          ? `${player} ${year} card ${shortSet}`
          : `${year} ${player} ${shortSet} ${parallel}`;
    case 'facebook-marketplace':
      return richness === 0
        ? `${player} card for sale`
        : richness === 1
          ? `${year} ${shortSet} ${player}`
          : `${year} ${shortSet} ${player} #${cardNumber} ${parallel}`;
    case 'facebook-groups':
      return richness === 0
        ? `${player} card ${year}`
        : richness === 1
          ? `${year} ${shortSet} ${player} #${cardNumber}`
          : `${year} ${shortSet} ${player} #${cardNumber} ${parallel} ${gradeText}`;
    case 'poshmark':
      return richness === 0
        ? `${player} ${year}`
        : richness === 1
          ? `${player} ${year} ${shortSet} ${cardNumber}`
          : `${player} ${year} ${shortSet} #${cardNumber} ${parallel} ${gradeText}`;
    case 'offerup':
      return richness === 0
        ? `${player} card`
        : richness === 1
          ? `${year} ${player} ${shortSet}`
          : `${year} ${shortSet} ${player} #${cardNumber}`;
    case 'craigslist':
      return richness === 0
        ? `${player} card`
        : richness === 1
          ? `${year} ${player} card ${shortSet}`
          : `${year} ${shortSet} ${player} #${cardNumber} ${parallel}`;
    case 'vinted':
      return richness === 0 ? `${player} card` : `${player} ${year} ${shortSet}`;
    case 'whatnot':
      return richness === 0
        ? `${player} ${year}`
        : richness === 1
          ? `${player} ${year} ${shortSet}`
          : `${year} ${shortSet} ${player} #${cardNumber}${condition === 'graded' ? ` ${gradeText}` : ''}`;
    case 'etsy':
      return `${player} ${year} ${shortSet} ${parallel} ${gradeText}`;
    default:
      return richness === 0
        ? `${player} ${year}`
        : richness === 1
          ? `${year} ${shortSet} ${player}`
          : `${year} ${shortSet} ${player} #${cardNumber} ${parallel}`;
  }
}

const VOLUME: Record<string, number> = {
  ebay: 22,
  mercari: 26,
  depop: 20,
  'facebook-marketplace': 28,
  whatnot: 18,
  poshmark: 18,
  offerup: 22,
  craigslist: 16,
  vinted: 14,
  'facebook-groups': 20,
  myslabs: 10,
  comc: 10,
  cardmarket: 9,
  tcgplayer: 8,
  goldin: 6,
  'fanatics-collect': 7,
  etsy: 12,
  amazon: 6,
};

function photoQualityFor(marketplace: MarketplaceId, rng: () => number): RawScan['photoQuality'] {
  if (marketplace === 'myslabs' || marketplace === 'comc' || marketplace === 'tcgplayer' || marketplace === 'goldin') {
    return 'scanned';
  }
  if (marketplace === 'amazon' || marketplace === 'fanatics-collect') return rng() < 0.5 ? 'scanned' : 'stock';
  const r = rng();
  if (r < 0.12) return 'stock';
  if (r < 0.42) return 'scanned';
  return 'phone';
}

/**
 * Picks a card weighted by liquidity, but balances across sets first so the
 * sample market spans several product lines instead of collapsing onto
 * whichever brand happens to be most popular. Set weight grows with the square
 * root of its catalog size, so a big set still shows up often without
 * crowding out everything else.
 */
function weightedCardPick(rng: () => number, sets: CatalogCard[][]) {
  const weights = sets.map((group) => Math.sqrt(group.length));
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

/** Catalog grouped by set, used by the balanced picker above. */
const CATALOG_SETS: CatalogCard[][] = Object.values(
  CATALOG.reduce<Record<string, CatalogCard[]>>((acc, c) => {
    (acc[c.identity.set] ??= []).push(c);
    return acc;
  }, {})
);

function priceRatioFor(marketplace: MarketplaceId, rng: () => number, condition: 'raw' | 'graded') {
  const hobby = MARKETPLACE_MAP[marketplace].hobbyPlatform;
  if (hobby) {
    const base = condition === 'graded' ? 0.78 + rng() * 0.42 : 0.62 + rng() * 0.55;
    return base;
  }
  // Casual P2P platforms: casual sellers frequently price below comps, but
  // keep the spread believable so the sample feed does not advertise
  // four-figure ROI on every listing.
  const base = condition === 'graded' ? 0.5 + rng() * 0.45 : 0.44 + rng() * 0.46;
  return base;
}

export function buildMockListings(seed = 99): Listing[] {
  const rng = mulberry32(seed);
  const listings: Listing[] = [];
  let counter = 0;

  MARKETPLACES.forEach((marketplace) => {
    const volume = VOLUME[marketplace.id] ?? 12;
    for (let i = 0; i < volume; i++) {
      counter += 1;
      const card = weightedCardPick(rng, CATALOG_SETS);
      const isGraded = rng() < 0.42;
      let gradeText = '';
      let grading: Grading = { grader: 'Raw' };

      if (isGraded) {
        const keys = Object.keys(card.gradedComps);
        const key = keys[Math.floor(rng() * keys.length)];
        const [grader, gnum] = key.split(' ');
        const parts = gnum.split('.');
        grading = {
          grader: grader as Grading['grader'],
          grade: Number(parts[0]),
          sub: parts[1] ? parts[1] : undefined,
        };
        gradeText = key;
      }

      const gk = gradeKeyFor(isGraded ? 'graded' : 'raw', grading.grader, grading.grade, grading.sub?.toString());
      const ratio = priceRatioFor(marketplace.id, rng, isGraded ? 'graded' : 'raw');
      const freeShipping = rng() < 0.18;
      const shipping = freeShipping ? 0 : Math.round(marketplace.typicalShipping * (0.8 + rng() * 0.5) * 100) / 100;

      const richness = richnessFor(marketplace.id, rng);
      const title = buildTitle(marketplace.id, richness, card.identity, isGraded ? 'graded' : 'raw', gradeText);
      const description = DESCRIPTIONS[Math.floor(rng() * DESCRIPTIONS.length)];

      const scan: RawScan = {
        title,
        description,
        photoQuality: photoQualityFor(marketplace.id, rng),
        hasFrontPhoto: true,
        hasBackPhoto: richness === 2 && rng() < 0.6,
      };

      const match = identifyCard(scan);

      // Price against the same comps the scorer will use, so the sample feed
      // shows a believable spread instead of invented four-figure ROI.
      const comp = COMPS[compKey(match.cardId, gk)] ?? COMPS[compKey(match.cardId, 'Raw')];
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
          parallel: match.identity.parallel,
        }),
        linkKind: 'search',
        seller: SELLERS[Math.floor(rng() * SELLERS.length)],
        sellerRating: Math.round((3.6 + rng() * 1.4) * 10) / 10,
        sellerSales: 3 + Math.floor(rng() * 220),
        condition: isGraded ? 'graded' : 'raw',
        grading,
        identity: match.identity,
        cardId: match.cardId,
        matchConfidence: match.confidence,
        matchReasons: match.reasons,
        listedAt: new Date(Date.now() - daysAgo * 86400000 - hoursAgo * 3600000).toISOString(),
        imageSeed: (card.liquidity * 31 + counter * 17) % 997,
        watchers: Math.floor(rng() * 40),
        location: LOCATIONS[Math.floor(rng() * LOCATIONS.length)],
        photoQuality: scan.photoQuality,
        live: false,
      });
    }
  });

  return listings;
}

export const MOCK_LISTINGS = buildMockListings();

export const CARD_BY_ID = CATALOG_MAP;

export function compsFor(listing: Listing) {
  const gk = gradeKeyFor(listing.condition, listing.grading.grader, listing.grading.grade, listing.grading.sub?.toString());
  return COMPS[compKey(listing.cardId, gk)] ?? COMPS[compKey(listing.cardId, 'Raw')];
}
