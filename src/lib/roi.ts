import { MARKETPLACE_MAP } from '@/src/constants/marketplaces';
import { compsFor } from '@/src/lib/mock';
import { Listing, ScoredListing } from '@/src/types';

/**
 * Fee + shipping model. Platform seller fees are taken on the eventual sale
 * price; outbound shipping is charged on top of the ask when the buyer pays it.
 */
export function scoreListing(listing: Listing): ScoredListing {
  const comps = compsFor(listing);
  const marketplace = MARKETPLACE_MAP[listing.marketplace];

  const expectedSale = comps.median;
  const fees = Math.round(expectedSale * marketplace.feeRate * 100) / 100 + marketplace.feeFlat;
  const shippingCost = listing.shipping > 0 ? listing.shipping : marketplace.typicalShipping;
  const netProceeds = Math.round((expectedSale - fees - shippingCost) * 100) / 100;
  const profit = Math.round((netProceeds - listing.price) * 100) / 100;
  const roiPct = listing.price > 0 ? Math.round((profit / listing.price) * 1000) / 10 : 0;
  const breakEvenPrice = Math.round((expectedSale - fees - shippingCost) * 100) / 100;

  // Weighted score blends ROI percentage, absolute profit and match confidence.
  const score =
    roiPct * 0.55 + Math.min(profit, 2000) * 0.3 * 0.1 + listing.matchConfidence * 20 * 0.6;

  return {
    ...listing,
    comps,
    expectedSale,
    fees,
    shippingCost,
    netProceeds,
    profit,
    roiPct,
    breakEvenPrice,
    score: Math.round(score * 100) / 100,
    // The ROI is only as good as the comps behind it. Until real sold
    // listings feed the comps, the numbers are reference estimates and the UI
    // has to say so.
    roiIsEstimate: comps.source !== 'live',
  };
}

export function scoreAll(listings: Listing[]): ScoredListing[] {
  return listings.map(scoreListing);
}

export function gradeLabel(listing: Listing): string {
  if (listing.condition === 'raw') return 'Raw / Ungraded';
  const { grader, grade, sub } = listing.grading;
  return sub ? `${grader} ${grade}.${sub}` : `${grader} ${grade}`;
}

export function roiTier(roiPct: number): 'hot' | 'strong' | 'solid' | 'thin' {
  if (roiPct >= 150) return 'hot';
  if (roiPct >= 80) return 'strong';
  if (roiPct >= 35) return 'solid';
  return 'thin';
}
