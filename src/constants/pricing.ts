/**
 * Price rules shared by every connector.
 *
 * Peer-to-peer marketplaces show a placeholder price of "$1" on listings that
 * are really "make an offer" — the seller has not named a price at all. Those
 * rows are not comparable against sold comps, so they are dropped instead of
 * being presented as bargain listings. A floor of $2 removes the placeholder
 * without touching any genuine listing.
 */
export const MIN_LISTING_PRICE = 2;

/** Text that marks a listing as an invitation to negotiate rather than a price. */
const MAKE_OFFER_PATTERNS = [
  /make\s+an?\s+offer/i,
  /make\s+offer/i,
  /name\s+your\s+(price|offer)/i,
  /offers?\s+accepted/i,
  /open\s+to\s+offers?/i,
  /or\s+best\s+offer/i,
  /price\s+on\s+request/i,
  /contact\s+for\s+price/i,
  /pm\s+for\s+price/i,
];

export function isMakeOfferText(...parts: (string | undefined | null)[]): boolean {
  const text = parts.filter(Boolean).join(' ');
  if (!text.trim()) return false;
  return MAKE_OFFER_PATTERNS.some((pattern) => pattern.test(text));
}

/**
 * True when a listing carries a real, comparable asking price.
 * Anything cheaper than the floor is a placeholder, not a deal.
 */
export function isUsablePrice(price: number, ...text: (string | undefined | null)[]): boolean {
  if (!Number.isFinite(price) || price < MIN_LISTING_PRICE) return false;
  if (isMakeOfferText(...text)) return false;
  return true;
}
