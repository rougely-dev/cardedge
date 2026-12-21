import { RawListing } from '@/src/lib/adapters/types';
import { Grading, MarketplaceId } from '@/src/types';

const SEARCH_URL = 'https://openapi.etsy.com/v3/application/listings/search';

export interface EtsyCredentials {
  /** Etsy API key in `keystring:shared_secret` format, as the x-api-key header requires. */
  apiKey: string;
}

export function etsyCredentialsFromEnv(env: Record<string, string | undefined>): EtsyCredentials | null {
  const apiKey = env.ETSY_API_KEY?.trim();
  if (!apiKey) return null;
  return { apiKey };
}

interface EtsyListing {
  listing_id: number;
  title: string;
  description?: string;
  price?: { amount?: number; divisor?: number; currency_code?: string };
  url?: string;
  tags?: string[];
  creation_timestamp?: number;
  quantity?: number;
  shop?: { shop_name?: string };
}

interface EtsyResponse {
  results?: EtsyListing[];
  count?: number;
}

function gradingFromTitle(title: string): { condition: 'raw' | 'graded'; grading: Grading } {
  const patterns: { pattern: RegExp; grader: Grading['grader'] }[] = [
    { pattern: /\bPSA\s*(\d{1,2}(?:\.\d)?)\b/i, grader: 'PSA' },
    { pattern: /\bBGS\s*(\d{1,2}(?:\.\d)?)\b/i, grader: 'BGS' },
    { pattern: /\bCGC\s*(\d{1,2}(?:\.\d)?)\b/i, grader: 'CGC' },
    { pattern: /\bSGC\s*(\d{1,2}(?:\.\d)?)\b/i, grader: 'SGC' },
  ];
  for (const { pattern, grader } of patterns) {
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
 * Searches live Etsy listings through the official v3 API. Requires a free
 * Etsy developer API key (ETSY_API_KEY).
 */
export async function searchEtsy(
  creds: EtsyCredentials,
  query: string,
  options: { limit?: number; minPrice?: number; maxPrice?: number } = {}
): Promise<RawListing[]> {
  const params = new URLSearchParams({
    keywords: query,
    limit: String(Math.min(options.limit ?? 50, 100)),
    sort_on: 'created',
    sort_order: 'desc',
    include_fields: 'listing_id,title,description,price,url,shop,creation_timestamp,quantity',
  });
  if (options.minPrice !== undefined) params.set('min_price', String(options.minPrice));
  if (options.maxPrice !== undefined) params.set('max_price', String(options.maxPrice));

  const res = await fetch(`${SEARCH_URL}?${params.toString()}`, {
    headers: { 'x-api-key': creds.apiKey },
  });
  if (!res.ok) throw new Error(`Etsy search failed (${res.status})`);

  const data = (await res.json()) as EtsyResponse;
  return (data.results ?? []).map((item) => {
    const { condition, grading } = gradingFromTitle(item.title ?? '');
    const divisor = item.price?.divisor ?? 100;
    const price = (item.price?.amount ?? 0) / (divisor || 100);
    return {
      id: `etsy_${item.listing_id}`,
      marketplace: 'etsy' as MarketplaceId,
      title: item.title ?? '',
      description: item.description ?? item.title ?? '',
      price,
      shipping: 0,
      url: item.url ?? `https://www.etsy.com/listing/${item.listing_id}`,
      seller: item.shop?.shop_name ?? 'Etsy seller',
      sellerRating: 0,
      sellerSales: 0,
      condition,
      grading,
      photoQuality: 'phone',
      hasFrontPhoto: true,
      hasBackPhoto: false,
      listedAt: item.creation_timestamp
        ? new Date(item.creation_timestamp * 1000).toISOString()
        : new Date().toISOString(),
      watchers: 0,
      location: '',
    };
  });
}
