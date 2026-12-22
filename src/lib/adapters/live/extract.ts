/**
 * Shared HTML → listings extraction used by both the local scanner and the
 * server-side scrapers.
 *
 * Marketplaces embed their search results as JSON inside a <script> tag. The
 * shape differs per site (Next.js __NEXT_DATA__, Redux __INITIAL_STATE__, ad-hoc
 * window assignments), so we locate the JSON object by scanning for a balanced
 * brace run rather than with a regex — regexes break as soon as the script
 * contains more than one statement.
 */

import { isUsablePrice } from '@/src/constants/pricing';

export interface ExtractedItem {
  title: string;
  price: number;
  url?: string;
  shipping?: number;
  raw?: Record<string, unknown>;
}

/** Returns the balanced `{...}` block that starts at `start`, or null. */
export function balancedObject(text: string, start: number): string | null {
  if (text[start] !== '{') return null;
  let depth = 0;
  let inString = false;
  let quote = '';
  let escaped = false;

  for (let i = start; i < text.length; i++) {
    const ch = text[i];
    if (escaped) {
      escaped = false;
      continue;
    }
    if (ch === '\\') {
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
    if (ch === '{') depth += 1;
    else if (ch === '}') {
      depth -= 1;
      if (depth === 0) return text.slice(start, i + 1);
    }
  }
  return null;
}

/** Finds every `name = { ... }` JSON assignment in a script body. */
export function extractJsonAssignments(script: string, names: string[]): string[] {
  const blocks: string[] = [];
  for (const name of names) {
    const index = script.indexOf(name);
    if (index < 0) continue;
    const braceIndex = script.indexOf('{', index + name.length);
    if (braceIndex < 0) continue;
    const block = balancedObject(script, braceIndex);
    if (block) blocks.push(block);
  }
  return blocks;
}

const TITLE_KEYS = ['title', 'name', 'subject', 'listing_title', 'product_title', 'item_title', 'display_name'];
const PRICE_KEYS = ['price', 'amount', 'sale_price', 'listing_price', 'currentPrice', 'original_price', 'asking_price'];
const URL_KEYS = ['url', 'permalink', 'listing_url', 'web_url', 'link', 'href', 'product_url'];

function pick(record: Record<string, unknown>, keys: string[]): unknown {
  for (const key of keys) {
    const value = record[key];
    if (value !== undefined && value !== null && value !== '') return value;
  }
  return undefined;
}

function priceOf(value: unknown): number {
  if (typeof value === 'number') return value;
  if (typeof value === 'string') {
    const parsed = Number.parseFloat(value.replace(/[^0-9.]/g, ''));
    return Number.isFinite(parsed) ? parsed : 0;
  }
  if (value && typeof value === 'object') {
    const nested = value as Record<string, unknown>;
    const inner = pick(nested, ['value', 'amount', 'price', 'currentPrice', 'originalPrice', 'salePrice']);
    return priceOf(inner);
  }
  return 0;
}

function isListingLike(record: Record<string, unknown>): boolean {
  const title = pick(record, TITLE_KEYS);
  if (typeof title !== 'string' || title.trim().length < 4) return false;
  const price = pick(record, PRICE_KEYS);
  if (price === undefined) return false;
  // A placeholder price ("$1, make an offer") is not a comparable asking
  // price, so it never becomes a listing.
  if (!isUsablePrice(priceOf(price), title)) return false;
  return true;
}

/** Collects listing-shaped objects from a parsed JSON tree. */
export function collectListings(node: unknown, limit = 300): ExtractedItem[] {
  const out: ExtractedItem[] = [];
  const seen = new Set<string>();

  const visit = (current: unknown, depth = 0): void => {
    if (depth > 16 || out.length >= limit) return;
    if (Array.isArray(current)) {
      for (const child of current) visit(child, depth + 1);
      return;
    }
    if (!current || typeof current !== 'object') return;

    const record = current as Record<string, unknown>;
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
          url: typeof urlRaw === 'string' ? urlRaw : undefined,
          raw: record,
        });
      }
    }
    for (const value of Object.values(record)) visit(value, depth + 1);
  };

  visit(node);
  return out;
}

/** Names commonly used for the embedded state object. */
export const STATE_NAMES = [
  '__INITIAL_STATE__',
  '__NEXT_DATA__',
  '__PRELOADED_STATE__',
  '__APOLLO_STATE__',
  '__NUXT__',
  '__DATA__',
  '__remixContext',
];

/**
 * Extracts listings from a marketplace HTML page: first from embedded JSON
 * state, then from plain DOM markup as a fallback.
 */
export function extractListingsFromHtml(html: string, baseUrl: string): ExtractedItem[] {
  const out: ExtractedItem[] = [];
  const seen = new Set<string>();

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

  // DOM fallback: anchor followed by a price.
  const pattern = /<a[^>]+href="([^"]+)"[^>]*>([\s\S]{0,400}?)<\/a>[\s\S]{0,300}?\$(\d[\d,.]*)/gi;
  let match;
  while ((match = pattern.exec(html)) !== null && out.length < 60) {
    const [, href, inner, price] = match;
    const title = inner.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();
    if (title.length < 8) continue;
    const amount = Number.parseFloat(price.replace(/,/g, ''));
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
