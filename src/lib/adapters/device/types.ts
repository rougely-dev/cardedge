import { Grading, MarketplaceId } from '@/src/types';

/** A listing card captured inside the marketplace page by the injected script. */
export interface DeviceItem {
  title: string;
  price: number;
  url?: string;
  seller?: string;
  /**
   * 'item' when the URL points at the individual listing, 'search' when the
   * marketplace only exposed the search page it was rendered on.
   */
  linkKind?: 'item' | 'search';
}

/** One marketplace searched from the device. */
export interface DeviceTarget {
  id: MarketplaceId;
  /** Search URL opened in the WebView. */
  url: string;
  /** The card term this page was opened for. */
  term?: string;
}

export interface DeviceTargetReport {
  marketplace: MarketplaceId;
  found: number;
  durationMs: number;
  /** HTTP status of the page load, when the marketplace answered. */
  status?: number;
  error?: string;
  /** The search page that was opened — the fallback link for a listing. */
  pageUrl?: string;
}

export interface DeviceScanResult {
  items: DeviceItem[];
  report: DeviceTargetReport;
}

/** Payload the injected script posts back over the WebView bridge. */
export interface DeviceMessage {
  type: 'cardedge';
  items: DeviceItem[];
}

/** Raw listing shape shared with the rest of the connector layer. */
export interface DeviceRawListing {
  id: string;
  marketplace: MarketplaceId;
  title: string;
  description: string;
  price: number;
  shipping: number;
  url: string;
  seller: string;
  sellerRating: number;
  sellerSales: number;
  condition: 'raw' | 'graded';
  grading: Grading;
  photoQuality: 'phone';
  hasFrontPhoto: boolean;
  hasBackPhoto: boolean;
  listedAt: string;
  watchers: number;
  location: string;
  /**
   * 'item' when the URL points at the individual listing, 'search' when the
   * marketplace only exposed the search page it was rendered on.
   */
  linkKind: 'item' | 'search';
}
