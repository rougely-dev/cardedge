import { Platform } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { MARKETPLACES } from '@/src/constants/marketplaces';
import { ADAPTERS } from '@/src/lib/adapters';
import { identifyCard } from '@/src/lib/ai';
import { MOCK_LISTINGS } from '@/src/lib/mock';
import { scoreAll } from '@/src/lib/roi';
import { Alert, Listing, MarketplaceId, SavedSearch, ScoredListing, SortMode, Sport } from '@/src/types';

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
}

export interface ScanState {
  status: 'idle' | 'scanning' | 'done';
  scanned: MarketplaceId[];
  active: MarketplaceId | null;
  lastScanAt: string | null;
  durationMs: number;
  listingsFound: number;
}

interface AppState {
  onboarded: boolean;
  enabled: MarketplaceId[];
  filters: Filters;
  results: ScoredListing[];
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
  minPrice: 0,
  maxPrice: 5000,
  sports: [],
  condition: 'all',
  sort: 'roi',
  minConfidence: 0,
  onlyFreeShipping: false,
};

export const useAppStore = create<AppState>()((set, get) => ({
  onboarded: false,
  enabled: MARKETPLACES.map((m) => m.id),
  filters: DEFAULT_FILTERS,
  results: scoreAll(MOCK_LISTINGS),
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
      scan: { status: 'scanning', scanned: [], active: enabled[0] ?? null, lastScanAt: null, durationMs: 0, listingsFound: 0 },
    });

    const collected: Listing[] = [];
    for (const id of enabled) {
      set((s) => ({ scan: { ...s.scan, active: id } }));
      try {
        const adapter = ADAPTERS[id];
        const raw = await adapter.search({});
        raw.forEach((r) => {
          const match = identifyCard({
            title: r.title,
            description: r.description,
            photoQuality: r.photoQuality,
            hasFrontPhoto: r.hasFrontPhoto,
            hasBackPhoto: r.hasBackPhoto,
          });
          if (match.confidence < 0.45) return;
          collected.push(
            adapter.normalize(r, match.identity, match.cardId, {
              confidence: match.confidence,
              reasons: match.reasons,
            })
          );
        });
      } catch {
        // A failing connector must never break the whole scan.
      }
      set((s) => ({ scan: { ...s.scan, scanned: [...s.scan.scanned, id] } }));
    }

    const scored = scoreAll(collected);
    set({
      results: scored,
      scan: {
        status: 'done',
        scanned: enabled,
        active: null,
        lastScanAt: new Date().toISOString(),
        durationMs: Date.now() - started,
        listingsFound: scored.length,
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

export function matchesQuery(listing: ScoredListing, query: string): boolean {
  const q = query.toLowerCase().trim();
  if (!q) return true;
  const haystack = [
    listing.identity.player,
    listing.identity.set,
    String(listing.identity.year),
    listing.identity.cardNumber,
    listing.identity.parallel,
    listing.identity.sport,
    listing.title,
    listing.grading.grader,
    listing.grading.grade ? String(listing.grading.grade) : '',
  ]
    .join(' ')
    .toLowerCase();
  return q.split(/\s+/).every((token) => haystack.includes(token));
}
