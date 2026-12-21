import { RawListing } from '@/src/lib/adapters/types';
import { Grading, MarketplaceId } from '@/src/types';

const TOKEN_URL = 'https://api.ebay.com/identity/v1/oauth2/token';
const BROWSE_URL = 'https://api.ebay.com/buy/browse/v1/item_summary/search';
const SCOPE = 'https://api.ebay.com/oauth/api_scope';

export interface EbayCredentials {
  clientId: string;
  clientSecret: string;
}

export function ebayCredentialsFromEnv(env: Record<string, string | undefined>): EbayCredentials | null {
  const clientId = env.EBAY_CLIENT_ID?.trim();
  const clientSecret = env.EBAY_CLIENT_SECRET?.trim();
  if (!clientId || !clientSecret) return null;
  return { clientId, clientSecret };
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
    headers: { authorization: `Bearer ${token}`, 'content-type': 'application/json' },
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
    };
  });
}
