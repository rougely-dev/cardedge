import { RawListing } from '@/src/lib/adapters/types';
import { fetchMarketplaceHtml, ProxyConfig } from '@/src/lib/adapters/live/http';
import { Grading, MarketplaceId } from '@/src/types';

export interface ScrapeTarget {
  id: MarketplaceId;
  /** Builds the marketplace search URL for a query. */
  searchUrl: (query: string) => string;
  /** Extracts listing payloads from the fetched HTML, if the site embeds JSON. */
  parse: (html: string, target: ScrapeTarget) => ScrapePayload[];
}

export interface ScrapePayload {
  title: string;
  price: number;
  url?: string;
  shipping?: number;
  seller?: string;
  location?: string;
  image?: string;
  condition?: 'raw' | 'graded';
  grading?: Grading;
  conditionAndGrading?: { condition: 'raw' | 'graded'; grading: Grading };
}

const GRADE_PATTERNS: { pattern: RegExp; grader: Grading['grader'] }[] = [
  { pattern: /\bPSA\s*(\d{1,2}(?:\.\d)?)\b/i, grader: 'PSA' },
  { pattern: /\bBGS\s*(\d{1,2}(?:\.\d)?)\b/i, grader: 'BGS' },
  { pattern: /\bCGC\s*(\d{1,2}(?:\.\d)?)\b/i, grader: 'CGC' },
  { pattern: /\bSGC\s*(\d{1,2}(?:\.\d)?)\b/i, grader: 'SGC' },
];

export function gradingFromTitle(title: string): { condition: 'raw' | 'graded'; grading: Grading } {
  for (const { pattern, grader } of GRADE_PATTERNS) {
    const match = pattern.exec(title);
    if (match) {
      const raw = Number.parseFloat(match[1]);
      if (!Number.isNaN(raw)) {
        return {
          condition: 'graded',
          grading: { grader, grade: Math.floor(raw), sub: raw % 1 ? String(Math.round((raw % 1) * 10)) : undefined },
        };
      }
    }
  }
  return { condition: 'raw', grading: { grader: 'Raw' } };
}

/**
 * Walks an embedded JSON blob and collects objects that look like listings.
 * Most React/Next.js storefronts embed their search results as JSON in the
 * initial HTML, which is far more stable to parse than the rendered markup.
 */
export function extractListingsFromJson(
  html: string,
  isListing: (node: Record<string, unknown>) => boolean
): ScrapePayload[] {
  const out: ScrapePayload[] = [];
  const seen = new Set<string>();

  const scripts = html.match(/<script[^>]*>([\s\S]*?)<\/script>/gi) ?? [];

  const visit = (node: unknown, depth = 0): void => {
    if (depth > 12 || out.length > 200) return;
    if (Array.isArray(node)) {
      node.forEach((child) => visit(child, depth + 1));
      return;
    }
    if (!node || typeof node !== 'object') return;

    const record = node as Record<string, unknown>;
    if (isListing(record)) {
      const payload = toPayload(record);
      if (payload && !seen.has(payload.title + payload.price)) {
        seen.add(payload.title + payload.price);
        out.push(payload);
      }
    }
    Object.values(record).forEach((value) => visit(value, depth + 1));
  };

  for (const script of scripts) {
    const body = script.replace(/^<script[^>]*>/i, '').replace(/<\/script>$/i, '').trim();
    if (!body || body.length < 40) continue;
    if (!/^[[{]/.test(body)) {
      const assignment = body.match(/=\s*(\{[\s\S]*\})\s*;?\s*$/);
      if (!assignment) continue;
      try {
        visit(JSON.parse(assignment[1]));
      } catch {
        continue;
      }
      continue;
    }
    try {
      visit(JSON.parse(body));
    } catch {
      continue;
    }
  }

  return out;
}

function pick(record: Record<string, unknown>, keys: string[]): unknown {
  for (const key of keys) {
    if (record[key] !== undefined && record[key] !== null) return record[key];
  }
  return undefined;
}

function hasPriceValue(value: unknown): boolean {
  if (typeof value === 'number') return true;
  if (typeof value === 'string') return value.length > 0;
  if (value && typeof value === 'object') {
    const nested = value as Record<string, unknown>;
    return ['value', 'amount', 'price', 'currentPrice', 'sale_price', 'listing_price'].some(
      (k) => nested[k] !== undefined && nested[k] !== null
    );
  }
  return false;
}

/** Default predicate: any object with a plausible title and a price field. */
export function defaultListingPredicate(node: Record<string, unknown>): boolean {
  const titleRaw = pick(node, ['title', 'name', 'subject', 'listing_title', 'product_title', 'item_title']);
  if (typeof titleRaw !== 'string' || titleRaw.trim().length < 4) return false;
  const priceRaw = pick(node, ['price', 'amount', 'sale_price', 'listing_price', 'currentPrice']);
  return hasPriceValue(priceRaw);
}

function toPayload(record: Record<string, unknown>): ScrapePayload | null {
  const titleRaw = pick(record, ['title', 'name', 'subject', 'listing_title', 'product_title', 'item_title']);
  const title = typeof titleRaw === 'string' ? titleRaw.trim() : '';
  if (!title || title.length < 4) return null;

  const priceRaw = pick(record, ['price', 'amount', 'sale_price', 'listing_price', 'currentPrice']);
  let price = 0;
  if (typeof priceRaw === 'number') price = priceRaw;
  else if (typeof priceRaw === 'string') price = Number.parseFloat(priceRaw.replace(/[^0-9.]/g, ''));
  else if (priceRaw && typeof priceRaw === 'object') {
    const nested = priceRaw as Record<string, unknown>;
    const amount = pick(nested, ['value', 'amount', 'price', 'currentPrice']);
    price = typeof amount === 'number' ? amount : Number.parseFloat(String(amount ?? '').replace(/[^0-9.]/g, ''));
  }
  if (!Number.isFinite(price) || price <= 0) return null;

  const urlRaw = pick(record, ['url', 'permalink', 'listing_url', 'web_url', 'link', 'href']);
  const idRaw = pick(record, ['id', 'listing_id', 'item_id', 'product_id', 'uuid']);
  const url = typeof urlRaw === 'string' ? urlRaw : idRaw ? undefined : undefined;

  const shippingRaw = pick(record, ['shipping', 'shipping_cost', 'shippingCost', 'shipping_price']);
  const shipping = typeof shippingRaw === 'number' ? shippingRaw : 0;

  const sellerRaw = pick(record, ['seller', 'seller_name', 'username', 'shop_name', 'seller_username']);
  const seller = typeof sellerRaw === 'string' ? sellerRaw : undefined;
  if (sellerRaw && typeof sellerRaw === 'object') {
    const nested = sellerRaw as Record<string, unknown>;
    const name = pick(nested, ['username', 'name', 'shop_name', 'display_name']);
    if (typeof name === 'string')
      return {
        ...(url ? { url } : {}),
        title,
        price,
        shipping,
        seller: name,
        conditionAndGrading: gradingFromTitle(title),
      };
  }

  return {
    title,
    price,
    shipping,
    url: typeof url === 'string' ? url : undefined,
    seller,
    location: undefined,
    image: undefined,
    ...gradingFields(title),
  };
}

function gradingFields(title: string): { conditionAndGrading: { condition: 'raw' | 'graded'; grading: Grading } } {
  return { conditionAndGrading: gradingFromTitle(title) };
}

/** Resolves a relative marketplace path against the page it was found on. */
function absoluteUrl(path: string | undefined, pageUrl: string): string {
  if (!path) return pageUrl;
  try {
    return new URL(path, pageUrl).toString();
  } catch {
    return pageUrl;
  }
}

/**
 * Scrapes a marketplace search page through the proxy layer and maps the
 * extracted payloads onto the connector contract.
 */
export async function scrapeTarget(
  target: ScrapeTarget,
  query: string,
  options: { limit?: number; proxy?: ProxyConfig } = {}
): Promise<RawListing[]> {
  const url = target.searchUrl(query);
  const html = await fetchMarketplaceHtml(url, { render: true, proxy: options.proxy });
  const payloads = target.parse(html, target);
  const limit = options.limit ?? 40;

  return payloads.slice(0, limit).map((p, index) => {
    const { condition, grading } = p.conditionAndGrading ?? gradingFromTitle(p.title);
    return {
      id: `${target.id}_live_${index}`,
      marketplace: target.id,
      title: p.title,
      description: p.title,
      price: p.price,
      shipping: p.shipping ?? 0,
      url: absoluteUrl(p.url, url),
      seller: p.seller ?? 'Marketplace seller',
      sellerRating: 0,
      sellerSales: 0,
      condition: p.condition ?? condition,
      grading,
      photoQuality: 'phone',
      hasFrontPhoto: true,
      hasBackPhoto: false,
      listedAt: new Date().toISOString(),
      watchers: 0,
      location: p.location ?? '',
    };
  });
}
