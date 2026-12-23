import { CATALOG } from '@/src/lib/catalog';
import { normalizeText } from '@/src/lib/normalize';
import { CardIdentity, Grading } from '@/src/types';

/**
 * One matcher for every place a search text is applied — the server scan, the
 * bundled fallback scan and the client-side filter.
 *
 * The bug this fixes: the old matcher compared the query against a haystack
 * that only contained the listing title plus the canonical player, set, card
 * number and parallel. Marketplace titles are lossy ("Wemby card"), nicknames
 * were not expanded ("wemby"), and the year and grade were missing entirely.
 * Because every token had to match, a two-word query such as
 * "wemby prizm" matched **nothing** while "mbappe prizm" matched only three
 * rows out of 272.
 */

/** Common nicknames and short names used in marketplace listing titles. */
export const PLAYER_ALIASES: Record<string, string[]> = {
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
  'gonzalo vivian bernal': ['vivian bernal', 'vivian'],
  'sergio ramos garcia': ['sergi ramos', 'ramos'],
  'jude bellingham': ['bellingham', 'bellingham jr'],
  'gunnar henderson': ['gunnar'],
  'connor mcdavid': ['mcdavid', 'mcdave'],
  'anthony edwards': ['ant edwards', 'edwards'],
  'stephen curry': ['curry'],
  'lamar jackson': ['lamar'],
  'patrick mahomes': ['mahomes'],
  'fernando tatis jr': ['tatis', 'tatis jr'],
  'mookie betts': ['betts'],
  'cristiano ronaldo': ['ronaldo', 'cr7'],
  'kylian mbappe cosanu': ['mbappe'],
};

function aliasKey(player: string): string {
  return player
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
}

export function aliasesFor(player: string): string[] {
  return PLAYER_ALIASES[aliasKey(player)] ?? [];
}

export interface HaystackSource {
  identity: CardIdentity;
  title: string;
  description?: string;
  grading?: Grading;
}

/**
 * Everything a listing can be found by: the canonical identity, the
 * nicknames people actually type, the numbers, and the marketplace title.
 */
export function buildHaystack(source: HaystackSource): string {
  const { identity, title, description, grading } = source;
  const player = identity.player ?? '';
  const surname = player.split(' ').slice(-1)[0] ?? '';
  const firstName = player.split(' ')[0] ?? '';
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
    grading?.grader ?? '',
    grading?.grade != null ? String(grading.grade) : '',
    grading?.sub ?? '',
    title,
    description ?? '',
  ]
    .filter(Boolean)
    .join(' ');
}

/** The parts of a query that can be relaxed without losing the intent. */
type TokenClass = 'required' | 'card' | 'year' | 'grade' | 'parallel' | 'set';

/**
 * Set names people shorten in a listing title. The identification layer uses
 * the same table, so both agree on what "prizm" means.
 */
export const SET_KEYWORDS: { token: string; set: string }[] = [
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
  { token: 'futura', set: 'Optic' },
  { token: 'sapphire', set: 'Sapphire' },
  { token: 'ruby', set: 'Ruby' },
  { token: 'shimmer', set: 'Shimmer' },
];

const SET_TOKENS = new Set(SET_KEYWORDS.map((k) => k.token));

const PARALLEL_WORDS = new Set([
  'rc',
  'rookie',
  'rated',
  'auto',
  'autograph',
  'sign',
  'signed',
  'refractor',
  'parallel',
  'numbered',
  'variant',
  'print',
  'check',
  'base',
  'gold',
  'silver',
  'sg',
  'sp',
]);

const GRADER_WORDS = new Set(['psa', 'bgs', 'cgc', 'sgc', 'graded', 'grade']);

function classify(token: string): TokenClass {
  if (/^(19|20)\d{2}$/.test(token)) return 'year';
  if (/^\d{1,3}$/.test(token)) return 'card';
  if (GRADER_WORDS.has(token)) return 'grade';
  if (SET_TOKENS.has(token)) return 'set';
  if (PARALLEL_WORDS.has(token)) return 'parallel';
  return 'required';
}

/**
 * A token matches the haystack on a word boundary, so "leo" does not match
 * "lebron" and "9" does not match "1999". Longer tokens may also match as a
 * plain substring, which keeps compound words like "wembanyama" working.
 */
export function tokenMatches(haystack: string, token: string): boolean {
  if (!token) return true;
  const escaped = token.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const boundary = new RegExp(`(^|[^a-z0-9])#?${escaped}([^a-z0-9]|$)`);
  if (boundary.test(haystack)) return true;
  return token.length >= 4 && haystack.includes(token);
}

export function queryTokens(query: string): string[] {
  return normalizeText(query)
    .split(/\s+/)
    .filter(Boolean);
}

/**
 * Strict match: every token of the query has to appear in the haystack.
 */
export function matchesQueryTokens(haystack: string, query: string): boolean {
  const tokens = queryTokens(query);
  if (!tokens.length) return true;
  const hay = normalizeText(haystack);
  return tokens.every((token) => tokenMatches(hay, token));
}

/**
 * How many query tokens match, ignoring the rest. Used to rank relaxation
 * levels and to pick the closest catalog card for a free-text query.
 */
export function scoreQueryTokens(haystack: string, query: string): number {
  const tokens = queryTokens(query);
  if (!tokens.length) return 0;
  const hay = normalizeText(haystack);
  return tokens.filter((token) => tokenMatches(hay, token)).length;
}

/**
 * Filters listings by the search text, relaxing the optional parts of the
 * query one group at a time so a feed never collapses to nothing while
 * matching listings exist.
 *
 * Relaxation order: grade/parallel tokens → year → card number. The union of
 * every level is returned, so the strict matches are always included.
 */
export function filterByQuery<T>(
  items: T[],
  query: string,
  toHaystack: (item: T) => string,
  options?: { minResults?: number }
): T[] {
  const tokens = queryTokens(query);
  if (!tokens.length) return items;

  const minResults = options?.minResults ?? 12;
  const haystacks = items.map(toHaystack);

  const strict = items.filter((_, index) => matchesQueryTokens(haystacks[index], query));
  if (strict.length >= minResults) return strict;

  const groups: TokenClass[] = ['grade', 'parallel', 'year', 'card', 'set'];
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

  // Last resort: keep the rows that match the most tokens so the user still
  // sees the closest possible results instead of an empty screen.
  if (seen.size === 0) {
    let best = 0;
    const scored = items.map((item, index) => ({
      item,
      score: scoreQueryTokens(haystacks[index], query),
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

/**
 * Resolves a free-text query to the catalog card it is most likely about, so
 * marketplace links can be built from the canonical identity ("Victor
 * Wembanyama 2023 Panini Prizm") instead of the raw wording the user typed.
 */
export function resolveQueryToCard(query: string): CardIdentity | null {
  const tokens = queryTokens(query);
  if (!tokens.length) return null;

  let best: { identity: CardIdentity; score: number } | null = null;
  for (const card of CATALOG) {
    const hay = normalizeText(
      [card.identity.player, ...aliasesFor(card.identity.player), card.identity.set, card.identity.year, card.identity.cardNumber, card.identity.parallel, card.identity.sport].join(' ')
    );
    const score = tokens.filter((token) => tokenMatches(hay, token)).length;
    if (score === 0) continue;
    if (!best || score > best.score) best = { identity: card.identity, score };
  }

  return best ? best.identity : null;
}
