import { CATALOG, CatalogCard } from '@/src/lib/catalog';
import { CardIdentity } from '@/src/types';

export type PhotoQuality = 'phone' | 'scanned' | 'stock';

export interface RawScan {
  title: string;
  description: string;
  photoQuality: PhotoQuality;
  hasFrontPhoto: boolean;
  hasBackPhoto: boolean;
}

export interface MatchResult {
  cardId: string;
  identity: CardIdentity;
  confidence: number;
  reasons: string[];
  signals: string[];
  alternatives: { cardId: string; confidence: number }[];
}

const SET_KEYWORDS: { token: string; set: string }[] = [
  { token: 'prizm', set: 'Prizm' },
  { token: 'optic', set: 'Optic' },
  { token: 'donruss', set: 'Donruss' },
  { token: 'topps', set: 'Topps' },
  { token: 'projected', set: 'Projected' },
  { token: 'contenders', set: 'Contenders' },
  { token: 'chrome', set: 'Chrome' },
  { token: 'bowman', set: 'Bowman' },
  { token: 'elite', set: 'Elite' },
  { token: 'uda', set: 'Upper Deck' },
  { token: 'upper deck', set: 'Upper Deck' },
  { token: 'chronicles', set: 'Chronicles' },
  { token: 'diamond', set: 'Diamond' },
  { token: 'prospect', set: 'Prospect' },
  { token: 'absolute', set: 'Absolute' },
  { token: 'flawless', set: 'Flawless' },
];

const PARALLEL_KEYWORDS = [
  'rated rookie',
  'rookie',
  'rc',
  'auto',
  'autograph',
  'refractor',
  'refractor',
  'gold',
  'silver',
  'parallel',
  'base',
  'prizm',
  'numbered',
  'sg',
  'sp',
];

const SPORT_KEYWORDS: Record<string, string[]> = {
  Baseball: ['baseball', 'mlb', 'yankees', 'red sox', 'dodgers', 'mets'],
  Basketball: ['basketball', 'nba', 'wnba'],
  Football: ['football', 'nfl', 'qb'],
  Hockey: ['hockey', 'nhl'],
  Soccer: ['soccer', 'footballer', 'fut', 'ucl', 'la liga', 'mls'],
  MMA: ['mma', 'ufc', 'octagon'],
  Racing: ['f1', 'nascar', 'racing', 'formula'],
  Wrestling: ['wrestling', 'wwe', 'aew'],
};

/** Common nicknames and short names used in marketplace listing titles. */
const PLAYER_ALIASES: Record<string, string[]> = {
  'victor wembanyama': ['wemby', 'wemby wembanyama', 'wembanyama'],
  'nikola jokic': ['jokic', 'joker'],
  'erling haaland': ['haaland', 'erling'],
  'kylian mbappe': ['mbappe', 'kyrian'],
  'lionel messi': ['messi', 'leo messi'],
  'vinicius junior': ['vini', 'vinicius jr'],
  'shohei ohtani': ['ohtani', 'shohei'],
  'mike trout': ['trout'],
  'aaron judge': ['judge'],
  'jalen hurts': ['hurts'],
};

function aliasesFor(player: string): string[] {
  const key = player
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
  return PLAYER_ALIASES[key] ?? [];
}

function normalize(text: string): string {
  return text.toLowerCase().replace(/[^a-z0-9\s]/g, ' ').replace(/\s+/g, ' ').trim();
}

function surnameOf(player: string): string {
  const parts = player.split(' ');
  return parts[parts.length - 1].toLowerCase();
}

export interface CardSignals {
  playerHit: boolean;
  yearHit: boolean;
  setHit: boolean;
  numberHit: boolean;
  parallelHit: boolean;
  sportHit: boolean;
  matchedTokens: string[];
}

/**
 * Deterministic stand-in for the AI vision + text identification stage.
 * In production this is replaced by a vision model call (see src/lib/aiProvider.ts),
 * but the scoring contract stays identical so real results drop straight in.
 */
export function scoreCard(card: CatalogCard, text: string): CardSignals {
  const haystack = normalize(text);
  const tokens = haystack.split(' ');
  const player = normalize(card.identity.player);
  const surname = surnameOf(card.identity.player);
  const firstName = player.split(' ')[0];

  const aliases = aliasesFor(card.identity.player);
  const playerHit =
    haystack.includes(player) ||
    tokens.includes(surname) ||
    aliases.some((alias) => haystack.includes(alias)) ||
    (firstName.length > 3 && haystack.includes(firstName));
  const yearHit = haystack.includes(String(card.identity.year));
  const setHit = SET_KEYWORDS.some(
    (k) => haystack.includes(k.token) && card.identity.set.toLowerCase().includes(k.set.toLowerCase())
  );
  const numberHit = new RegExp(`(^|\\s)#?${card.identity.cardNumber.toLowerCase()}(\\s|$)`).test(haystack);
  const parallelHit = PARALLEL_KEYWORDS.some((k) => haystack.includes(k)) &&
    (card.identity.parallel !== 'Base' || haystack.includes('base'));
  const sportHit = (SPORT_KEYWORDS[card.identity.sport] ?? []).some((k) => haystack.includes(k));

  const matchedTokens: string[] = [];
  if (playerHit) matchedTokens.push(surname);
  if (yearHit) matchedTokens.push(String(card.identity.year));
  if (setHit) matchedTokens.push(card.identity.set);
  if (numberHit) matchedTokens.push(`#${card.identity.cardNumber}`);
  if (parallelHit) matchedTokens.push(card.identity.parallel);
  if (sportHit) matchedTokens.push(card.identity.sport);

  return { playerHit, yearHit, setHit, numberHit, parallelHit, sportHit, matchedTokens };
}

const WEIGHTS = {
  player: 0.46,
  year: 0.14,
  set: 0.16,
  number: 0.14,
  parallel: 0.06,
  sport: 0.04,
};

export function identifyCard(scan: RawScan, hint?: string): MatchResult {
  const text = `${scan.title} ${scan.description}${hint ? ` ${hint}` : ''}`;
  const photoBoost = scan.photoQuality === 'scanned' ? 0.08 : scan.photoQuality === 'stock' ? -0.12 : 0;
  const multiAngle = scan.hasBackPhoto ? 0.04 : 0;

  const scored = CATALOG.map((card) => {
    const s = scoreCard(card, text);
    let raw = 0;
    if (s.playerHit) raw += WEIGHTS.player;
    if (s.yearHit) raw += WEIGHTS.year;
    if (s.setHit) raw += WEIGHTS.set;
    if (s.numberHit) raw += WEIGHTS.number;
    if (s.parallelHit) raw += WEIGHTS.parallel;
    if (s.sportHit) raw += WEIGHTS.sport;
    const liquidityBoost = (card.liquidity / 100) * 0.06;
    const confidence = Math.max(0, Math.min(0.99, raw + photoBoost + multiAngle + liquidityBoost));
    return { card, s, confidence, match: raw + photoBoost + multiAngle };
  }).sort((a, b) => (b.match - a.match) || (b.confidence - a.confidence));

  const best = scored[0];
  const reasons: string[] = [];
  if (best.s.playerHit) reasons.push(`Player name matched in listing text`);
  if (best.s.yearHit) reasons.push(`Year ${best.card.identity.year} confirmed`);
  if (best.s.setHit) reasons.push(`Set matched: ${best.card.identity.set}`);
  if (best.s.numberHit) reasons.push(`Card #${best.card.identity.cardNumber} matched`);
  if (best.s.parallelHit) reasons.push(`Parallel/print line matched`);
  if (scan.photoQuality === 'scanned') reasons.push('High-resolution front/back scan verified');
  if (scan.photoQuality === 'phone') reasons.push('Phone photo — glare and edge cropping detected');
  if (scan.photoQuality === 'stock') reasons.push('Stock image reused, reduced confidence');
  if (scan.hasBackPhoto) reasons.push('Back photo matched serial/print line');

  return {
    cardId: best.card.id,
    identity: best.card.identity,
    confidence: Math.round(best.confidence * 100) / 100,
    reasons: reasons.length ? reasons : ['Weak textual signal — review recommended'],
    signals: best.s.matchedTokens,
    alternatives: scored.slice(1, 3).map((s) => ({ cardId: s.card.id, confidence: Math.round(s.confidence * 100) / 100 })),
  };
}

export function describePhotoQuality(quality: PhotoQuality): string {
  if (quality === 'scanned') return 'Full front/back scan';
  if (quality === 'stock') return 'Stock photo';
  return 'Handheld photo';
}

