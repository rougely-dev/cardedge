import { RawListing } from '@/src/lib/adapters/types';
import { Grading, MarketplaceId } from '@/src/types';

const TOKEN_URL = 'https://api.ebay.com/identity/v1/oauth2/token';
const BROWSE_URL = 'https://api.ebay.com/buy/browse/v1/item_summary/search';
const SCOPE = 'https://api.ebay.com/oauth/api_scope';
// The Browse API defaults to EBAY_US, but sending it explicitly avoids a
// "marketplace not supported" error on accounts with a different default.
const MARKETPLACE_ID = 'EBAY_US';

export interface EbayCredentials {
  clientId: string;
  clientSecret: string;
}

export interface EbayConnectionTest {
  ok: boolean;
  /** Human readable reason, safe to show in the app. */
  message: string;
  /** Number of live listings the credentials could actually retrieve. */
  sampleCount: number;
}

export function ebayCredentialsFromEnv(env: Record<string, string | undefined>): EbayCredentials | null {
  const clientId = env.EBAY_CLIENT_ID?.trim();
  const clientSecret = env.EBAY_CLIENT_SECRET?.trim();
  if (!clientId || !clientSecret) return null;
  return { clientId, clientSecret };
}

/**
 * Verifies eBay credentials end to end: it exchanges them for an access token
 * and runs one small Browse query. This tells the user straight away whether
 * the App ID / Cert ID pair works, instead of only seeing an empty feed.
 */
export async function testEbayConnection(creds: EbayCredentials): Promise<EbayConnectionTest> {
  let token: string;
  try {
    token = await accessToken(creds);
  } catch (error) {
    const status =
      error instanceof Error && /\((\d+)\)/.test(error.message)
        ? /\((\d+)\)/.exec(error.message)?.[1]
        : undefined;
    if (status === '401') {
      return {
        ok: false,
        message: 'eBay rejected these credentials (401). Check the App ID and Cert ID.',
        sampleCount: 0,
      };
    }
    return {
      ok: false,
      message: `Could not reach eBay to sign in: ${error instanceof Error ? error.message : 'unknown error'}`,
      sampleCount: 0,
    };
  }

  try {
    const params = new URLSearchParams({
      q: 'sports trading card',
      limit: '5',
      filter: 'buyingOptions:{FIXED_PRICE}',
    });
    const res = await fetch(`${BROWSE_URL}?${params.toString()}`, {
      headers: {
        authorization: `Bearer ${token}`,
        'content-type': 'application/json',
        'x-ebay-c-marketplace-id': MARKETPLACE_ID,
      },
    });
    if (!res.ok) {
    const body = await res.text().catch(() => '');
    return {
      ok: false,
      message:
        res.status === 403
          ? `eBay signed in but denied the search (403). A Production keyset stays disabled until you opt in to the marketplace closure notifications on developer.ebay.com, and the Browse API must be enabled for the app. ${body.slice(0, 120)}`
          : `eBay search failed (${res.status}): ${body.slice(0, 120)}`,
      sampleCount: 0,
    };
  }
    const data = (await res.json()) as { itemSummaries?: unknown[] };
    const count = data.itemSummaries?.length ?? 0;
    return {
      ok: true,
      message: `eBay connected. The Browse API returned ${count} live listing${count === 1 ? '' : 's'}.`,
      sampleCount: count,
    };
  } catch (error) {
    return {
      ok: false,
      message: `eBay search failed: ${error instanceof Error ? error.message : 'unknown error'}`,
      sampleCount: 0,
    };
  }
}

let tokenCache: { token: string; expiresAt: number } | null = null;

async function accessToken(creds: EbayCredentials): Promise<string> {
  if (tokenCache && tokenCache.expiresAt > Date.now() + 30_000) return tokenCache.token;

  const basic = Buffer.from(`${creds.clientId}:${creds.clientSecret}`).toString('base64');
  const res = await fetch(TOKEN_URL, {
    method: 'POST',
    headers: {
      authorization: `Basic ${basic}`,
      'content-type': 'application/x-www-form-urlencoded',
    },
    body: new URLSearchParams({
      grant_type: 'client_credentials',
      scope: SCOPE,
    }).toString(),
  });

  if (!res.ok) throw new Error(`eBay auth failed (${res.status})`);
  const data = (await res.json()) as { access_token: string; expires_in: number };
  tokenCache = { token: data.access_token, expiresAt: Date.now() + data.expires_in * 1000 };
  return tokenCache.token;
}

interface EbayItem {
  itemId: string;
  title: string;
  price?: { value?: number; currency?: string };
  itemLocation?: { country?: string };
  image?: { imageUrl?: string };
  seller?: { username?: string };
  condition?: string;
  conditionId?: string;
  itemWebUrl?: string;
  shippingOptions?: { shippingCost?: { value?: number } }[];
  itemCreationDate?: string;
}

const GRADE_PATTERNS: { pattern: RegExp; grader: Grading['grader']; grade: number }[] = [
  { pattern: /\bPSA\s*(\d{1,2}(?:\.\d)?)\b/i, grader: 'PSA', grade: 0 },
  { pattern: /\bBGS\s*(\d{1,2}(?:\.\d)?)\b/i, grader: 'BGS', grade: 0 },
  { pattern: /\bCGC\s*(\d{1,2}(?:\.\d)?)\b/i, grader: 'CGC', grade: 0 },
  { pattern: /\bSGC\s*(\d{1,2}(?:\.\d)?)\b/i, grader: 'SGC', grade: 0 },
];

function gradingFromTitle(title: string): { condition: 'raw' | 'graded'; grading: Grading } {
  for (const { pattern, grader } of GRADE_PATTERNS) {
    const match = pattern.exec(title);
    if (match) {
      const raw = Number.parseFloat(match[1]);
      if (!Number.isNaN(raw)) {
        const grade = Math.floor(raw);
        const sub = raw % 1 ? String(Math.round((raw % 1) * 10)) : undefined;
        return { condition: 'graded', grading: { grader, grade, sub } };
      }
    }
  }
  return { condition: 'raw', grading: { grader: 'Raw' } };
}

/**
 * Searches live eBay listings through the official Browse API. Requires free
 * developer credentials (EBAY_CLIENT_ID / EBAY_CLIENT_SECRET).
 */
export async function searchEbay(
  creds: EbayCredentials,
  query: string,
  options: { limit?: number; minPrice?: number; maxPrice?: number } = {}
): Promise<RawListing[]> {
  const token = await accessToken(creds);
  const params = new URLSearchParams({
    q: query,
    limit: String(Math.min(options.limit ?? 50, 50)),
    sort: 'newlyListed',
  });

  const filters: string[] = ['buyingOptions:{FIXED_PRICE}'];
  if (options.minPrice !== undefined) filters.push(`price:[${options.minPrice}]`);
  if (options.maxPrice !== undefined) filters.push(`price:[${options.maxPrice}]`);
  params.set('filter', filters.join(','));
  params.set('fieldgroups', 'ITEM_DETAILS');

  const res = await fetch(`${BROWSE_URL}?${params.toString()}`, {
    headers: {
      authorization: `Bearer ${token}`,
      'content-type': 'application/json',
      'x-ebay-c-marketplace-id': MARKETPLACE_ID,
    },
  });
  if (!res.ok) throw new Error(`eBay browse failed (${res.status})`);

  const data = (await res.json()) as { itemSummaries?: EbayItem[] };
  const now = Date.now();

  return (data.itemSummaries ?? []).map((item) => {
    const { condition, grading } = gradingFromTitle(item.title ?? '');
    const shipping = item.shippingOptions?.[0]?.shippingCost?.value ?? 0;
    const price = item.price?.value ?? 0;
    return {
      id: `ebay_${item.itemId}`,
      marketplace: 'ebay' as MarketplaceId,
      title: item.title ?? '',
      description: item.title ?? '',
      price,
      shipping,
      url: item.itemWebUrl ?? `https://www.ebay.com/itm/${item.itemId}`,
      seller: item.seller?.username ?? 'eBay seller',
      sellerRating: 0,
      sellerSales: 0,
      condition,
      grading,
      photoQuality: 'phone',
      hasFrontPhoto: Boolean(item.image?.imageUrl),
      hasBackPhoto: false,
      listedAt: item.itemCreationDate ?? new Date(now).toISOString(),
      watchers: 0,
      location: item.itemLocation?.country ?? '',
      // The Browse API returns a real permalink for the individual item, so a
      // live eBay row always links straight to the listing.
      linkKind: 'item',
    };
  });
}
