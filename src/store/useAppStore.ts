import { Platform } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { MARKETPLACES } from '@/src/constants/marketplaces';
import { MIN_LISTING_PRICE } from '@/src/constants/pricing';
import { fetchScan } from '@/src/lib/apiClient';
import { scanDeviceMarkets } from '@/src/lib/adapters/device';
import { MOCK_LISTINGS } from '@/src/lib/mock';
import { scoreAll } from '@/src/lib/roi';
import { buildHaystack, filterByQuery, matchesQueryTokens } from '@/src/lib/queryMatch';
import { Alert, MarketplaceId, SavedSearch, ScoredListing, SortMode, Sport } from '@/src/types';

export interface Filters {
  query: string;
  minRoi: number;
  minPrice: number;
  maxPrice: number;
  sports: Sport[];
  condition: 'all' | 'raw' | 'graded';
  sort: SortMode;
  minConfidence: number;
  onlyFreeShipping: boolean;
  /** Show only listings that came from a live marketplace, not the sample set. */
  liveOnly: boolean;
}

export interface ScanState {
  status: 'idle' | 'scanning' | 'done';
  /** 'live' = every result came from a live marketplace API, 'mixed' = live + demo, 'demo' = sample dataset only. */
  source?: 'live' | 'mixed' | 'demo' | 'bundled';
  liveSources: string[];
  demoSources: string[];
  /** Peer-to-peer marketplaces that were scanned on this phone. */
  deviceSources: string[];
  /** Per-marketplace result of the on-device scan, including failures. */
  deviceReports: { marketplace: MarketplaceId; found: number; durationMs: number; error?: string }[];
  /** Upstream marketplace requests made during the last scan (proxy credits used). */
  upstreamFetches: number;
  scanned: MarketplaceId[];
  active: MarketplaceId | null;
  lastScanAt: string | null;
  durationMs: number;
  listingsFound: number;
  /** Listings that came from a live marketplace. */
  liveCount: number;
  /** Listings that came from the bundled sample dataset (illustrative only). */
  sampleCount: number;
}

interface AppState {
  onboarded: boolean;
  enabled: MarketplaceId[];
  filters: Filters;
  results: ScoredListing[];
  /**
   * Listings that have been opened at least once. A re-scan replaces
   * `results`, but an opened card must stay resolvable — otherwise the detail
   * screen shows "listing no longer available" the moment a scan finishes.
   */
  listingCache: Record<string, ScoredListing>;
  watchlist: string[];
  savedSearches: SavedSearch[];
  alerts: Alert[];
  scan: ScanState;

  completeOnboarding: () => void;
  resetOnboarding: () => void;
  toggleMarketplace: (id: MarketplaceId) => void;
  enableAll: () => void;
  setFilter: <K extends keyof Filters>(key: K, value: Filters[K]) => void;
  resetFilters: () => void;
  toggleWatch: (cardId: string) => void;
  saveSearch: (query: string) => void;
  removeSavedSearch: (id: string) => void;
  addAlert: (alert: Omit<Alert, 'id' | 'createdAt' | 'triggeredCount'>) => void;
  toggleAlert: (id: string) => void;
  removeAlert: (id: string) => void;
  runScan: () => Promise<void>;
}

const DEFAULT_FILTERS: Filters = {
  query: '',
  minRoi: 0,
  // Anything priced at $1 is a "make an offer" placeholder, not a real ask.
  minPrice: MIN_LISTING_PRICE,
  maxPrice: 5000,
  sports: [],
  condition: 'all',
  sort: 'roi',
  minConfidence: 0,
  onlyFreeShipping: false,
  liveOnly: false,
};

export const useAppStore = create<AppState>()((set, get) => ({
  onboarded: false,
  enabled: MARKETPLACES.map((m) => m.id),
  filters: DEFAULT_FILTERS,
  results: scoreAll(MOCK_LISTINGS),
  listingCache: {},
  watchlist: [],
  savedSearches: [],
  alerts: [],
  scan: {
    status: 'idle',
    scanned: [],
    active: null,
    lastScanAt: null,
    durationMs: 0,
    listingsFound: 0,
    liveSources: [],
    demoSources: [],
    deviceSources: [],
    deviceReports: [],
    upstreamFetches: 0,
    liveCount: 0,
    sampleCount: 0,
  },

  completeOnboarding: () => set({ onboarded: true }),
  resetOnboarding: () => set({ onboarded: false }),

  toggleMarketplace: (id) =>
    set((s) => ({
      enabled: s.enabled.includes(id) ? s.enabled.filter((m) => m !== id) : [...s.enabled, id],
    })),
  enableAll: () => set({ enabled: MARKETPLACES.map((m) => m.id) }),

  setFilter: (key, value) => set((s) => ({ filters: { ...s.filters, [key]: value } })),
  resetFilters: () => set({ filters: DEFAULT_FILTERS }),

  toggleWatch: (cardId) =>
    set((s) => ({
      watchlist: s.watchlist.includes(cardId)
        ? s.watchlist.filter((c) => c !== cardId)
        : [...s.watchlist, cardId],
    })),

  saveSearch: (query) =>
    set((s) => {
      if (!query.trim()) return s;
      const existing = s.savedSearches.find((x) => x.query === query.trim());
      if (existing) return s;
      const search: SavedSearch = {
        id: `srch_${Date.now()}`,
        query: query.trim(),
        minRoi: s.filters.minRoi,
        marketplaces: s.enabled,
        createdAt: new Date().toISOString(),
        matches: s.results.filter((r) => matchesQuery(r, query.trim())).length,
      };
      return { savedSearches: [search, ...s.savedSearches] };
    }),

  removeSavedSearch: (id) => set((s) => ({ savedSearches: s.savedSearches.filter((x) => x.id !== id) })),

  addAlert: (alert) =>
    set((s) => ({
      alerts: [
        { ...alert, id: `alrt_${Date.now()}`, createdAt: new Date().toISOString(), triggeredCount: 0 },
        ...s.alerts,
      ],
    })),
  toggleAlert: (id) =>
    set((s) => ({
      alerts: s.alerts.map((a) => (a.id === id ? { ...a, enabled: !a.enabled } : a)),
    })),
  removeAlert: (id) => set((s) => ({ alerts: s.alerts.filter((a) => a.id !== id) })),

  runScan: async () => {
    const enabled = get().enabled;
    const started = Date.now();
    set({
      scan: {
        status: 'scanning',
        scanned: [],
        active: enabled[0] ?? null,
        lastScanAt: null,
        durationMs: 0,
        listingsFound: 0,
        liveSources: [],
        demoSources: [],
        deviceSources: [],
        deviceReports: [],
        upstreamFetches: 0,
        liveCount: 0,
        sampleCount: 0,
      },
    });

    for (const id of enabled) {
      set((s) => ({ scan: { ...s.scan, active: id } }));
      set((s) => ({ scan: { ...s.scan, scanned: [...s.scan.scanned, id] } }));
    }

    const query = get().filters.query;
    const response = await fetchScan(enabled, query);

    // Peer-to-peer marketplaces refuse datacenter IPs, so on a phone they are
    // scanned from the device itself through the in-app browser.
    const device = await scanDeviceMarkets(enabled, query, (id) =>
      set((s) => ({ scan: { ...s.scan, active: id } }))
    );

    const listings = [...response.listings, ...device.listings];
    const liveSources = [...new Set([...response.liveSources, ...device.liveSources])];
    const demoSources = response.demoSources.filter((id) => !liveSources.includes(id));
    const source = liveSources.length ? (demoSources.length ? 'mixed' : 'live') : response.source;

    // When a marketplace produced real listings, its sample rows are dropped
    // so a live deal is never mixed with an illustrative one for the same
    // source. The server does this for its own live connectors; the on-device
    // scan needs the same rule applied here.
    const merged = listings.filter((l) => l.live || !liveSources.includes(l.marketplace));

    const scored = scoreAll(merged).sort((a, b) => {
      // Live listings come first at equal ROI.
      if (a.live !== b.live) return a.live ? -1 : 1;
      return b.score - a.score;
    });
    const deviceSources = [...device.liveSources];
    const liveCount = scored.filter((l) => l.live).length;

    set({
      results: scored,
      listingCache: {
        ...get().listingCache,
        ...Object.fromEntries(scored.map((l) => [l.id, l])),
      },
      scan: {
        status: 'done',
        scanned: enabled,
        active: null,
        lastScanAt: response.scannedAt,
        durationMs: Date.now() - started,
        listingsFound: scored.length,
        source,
        liveSources,
        demoSources,
        deviceSources,
        deviceReports: device.reports,
        upstreamFetches: response.upstreamFetches + device.upstreamFetches,
        liveCount,
        sampleCount: scored.length - liveCount,
      },
    });
  },
}));

const STORAGE_KEY = 'cardedge-store';

interface PersistedState {
  onboarded: boolean;
  enabled: MarketplaceId[];
  filters: Filters;
  watchlist: string[];
  savedSearches: SavedSearch[];
  alerts: Alert[];
}

function applyPersisted(raw: string | null) {
  if (!raw) return;
  try {
    const parsed = JSON.parse(raw) as Partial<PersistedState>;
    useAppStore.setState({
      onboarded: parsed.onboarded ?? false,
      enabled: parsed.enabled ?? MARKETPLACES.map((m) => m.id),
      filters: { ...DEFAULT_FILTERS, ...(parsed.filters ?? {}) },
      watchlist: parsed.watchlist ?? [],
      savedSearches: parsed.savedSearches ?? [],
      alerts: parsed.alerts ?? [],
    });
  } catch {
    // Corrupt payload — start from defaults.
  }
}

/**
 * Hand-rolled persistence instead of zustand's `persist` middleware: the
 * middleware bundle ships ESM-only devtools code that breaks the web build.
 */
export function hydrateStore() {
  AsyncStorage.getItem(STORAGE_KEY)
    .then(applyPersisted)
    .catch(() => undefined);
}

/** Web reads are synchronous so deep links never bounce through onboarding. */
export function hydrateStoreSync() {
  if (Platform.OS !== 'web') return;
  try {
    applyPersisted(globalThis.localStorage?.getItem(STORAGE_KEY) ?? null);
  } catch {
    // Storage unavailable (private mode) — defaults are fine.
  }
}

if (Platform.OS === 'web') hydrateStoreSync();

export function persistStore() {
  const s = useAppStore.getState();
  const payload: PersistedState = {
    onboarded: s.onboarded,
    enabled: s.enabled,
    filters: s.filters,
    watchlist: s.watchlist,
    savedSearches: s.savedSearches,
    alerts: s.alerts,
  };
  AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(payload)).catch(() => undefined);
}

/**
 * Applies every filter to the results.
 *
 * The free-text search is matched against the rich haystack and relaxed when
 * a strict match would empty the feed — the old per-listing check meant a
 * two-word query collapsed the whole list to a handful of rows.
 */
export function applyFilters(
  results: ScoredListing[],
  filters: Filters,
  enabled: MarketplaceId[]
): ScoredListing[] {
  const base = results.filter((r) => {
    if (!enabled.includes(r.marketplace)) return false;
    if (filters.liveOnly && !r.live) return false;
    if (r.roiPct < filters.minRoi) return false;
    if (r.price < filters.minPrice || r.price > filters.maxPrice) return false;
    if (filters.minConfidence > 0 && r.matchConfidence < filters.minConfidence) return false;
    if (filters.condition !== 'all' && r.condition !== filters.condition) return false;
    if (filters.sports.length && !filters.sports.includes(r.identity.sport)) return false;
    if (filters.onlyFreeShipping && r.shipping !== 0) return false;
    return true;
  });

  return filters.query.trim()
    ? filterByQuery(base, filters.query, (r) => buildHaystack(r))
    : base;
}

/**
 * True when a listing matches the free-text search.
 */
export function matchesQuery(listing: ScoredListing, query: string): boolean {
  if (!query.trim()) return true;
  return matchesQueryTokens(buildHaystack(listing), query);
}

/**
 * Finds a listing by id in the current results, falling back to the cache of
 * listings that were seen during an earlier scan.
 */
export function findListing(
  results: ScoredListing[],
  cache: Record<string, ScoredListing>,
  id: string
): ScoredListing | undefined {
  return results.find((r) => r.id === id) ?? cache[id];
}
