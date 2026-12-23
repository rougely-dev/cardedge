import React, { useCallback, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Link2, Radar, SlidersHorizontal, X } from 'lucide-react-native';
import OpportunityCard from '@/src/components/OpportunityCard';
import SlabFrame from '@/src/components/SlabFrame';
import SourceBadge from '@/src/components/SourceBadge';
import { EmptyState } from '@/src/components/ui';
import { MARKETPLACE_MAP } from '@/src/constants/marketplaces';
import { colors, radius, spacing, typography } from '@/src/constants/theme';
import { applyFilters, useAppStore } from '@/src/store/useAppStore';
import { ScoredListing, SortMode } from '@/src/types';

const SORT_OPTIONS: { id: SortMode; label: string }[] = [
  { id: 'roi', label: 'Biggest ROI' },
  { id: 'profit', label: '$ Profit' },
  { id: 'confidence', label: 'Confidence' },
  { id: 'price', label: 'Price' },
  { id: 'newest', label: 'Newest' },
];

export default function OpportunityFeed() {
  const router = useRouter();
  const results = useAppStore((s) => s.results);
  const enabled = useAppStore((s) => s.enabled);
  const filters = useAppStore((s) => s.filters);
  const setFilter = useAppStore((s) => s.setFilter);
  const resetFilters = useAppStore((s) => s.resetFilters);
  const scan = useAppStore((s) => s.scan);
  const runScan = useAppStore((s) => s.runScan);
  const watchlist = useAppStore((s) => s.watchlist);
  const toggleWatch = useAppStore((s) => s.toggleWatch);
  const [refreshing, setRefreshing] = useState(false);

  const filtered = useMemo(() => {
    const out = applyFilters(results, filters, enabled);

    const sorted = [...out];
    switch (filters.sort) {
      case 'profit':
        sorted.sort((a, b) => b.profit - a.profit);
        break;
      case 'confidence':
        sorted.sort((a, b) => b.matchConfidence - a.matchConfidence);
        break;
      case 'price':
        sorted.sort((a, b) => a.price - b.price);
        break;
      case 'newest':
        sorted.sort((a, b) => +new Date(b.listedAt) - +new Date(a.listedAt));
        break;
      default:
        sorted.sort((a, b) => b.roiPct - a.roiPct);
    }
    // Live listings always come before sample rows.
    sorted.sort((a, b) => (a.live === b.live ? 0 : a.live ? -1 : 1));
    return sorted;
  }, [results, enabled, filters]);

  const stats = useMemo(() => {
    const sources = new Set(filtered.map((f) => f.marketplace));
    const avgRoi = filtered.length ? filtered.reduce((a, b) => a + b.roiPct, 0) / filtered.length : 0;
    const totalProfit = filtered.reduce((a, b) => a + b.profit, 0);
    const live = filtered.filter((f) => f.live).length;
    return { sources: sources.size, avgRoi, totalProfit, live };
  }, [filtered]);

  const topDeal = filtered.find((f) => f.live) ?? filtered[0];

  const activeFilters = useMemo(() => {
    const chips: { key: string; label: string; clear: () => void }[] = [];
    if (filters.query.trim()) {
      chips.push({
        key: 'query',
        label: `“${filters.query.trim()}”`,
        clear: () => setFilter('query', ''),
      });
    }
    if (filters.minRoi > 0) {
      chips.push({
        key: 'minRoi',
        label: `ROI ≥ ${filters.minRoi}%`,
        clear: () => setFilter('minRoi', 0),
      });
    }
    if (filters.minPrice !== 2 || filters.maxPrice !== 5000) {
      chips.push({
        key: 'price',
        label: `$${filters.minPrice}–$${filters.maxPrice}`,
        clear: () => {
          setFilter('minPrice', 2);
          setFilter('maxPrice', 5000);
        },
      });
    }
    if (filters.sports.length) {
      chips.push({
        key: 'sports',
        label: filters.sports.join(', '),
        clear: () => setFilter('sports', []),
      });
    }
    if (filters.condition !== 'all') {
      chips.push({
        key: 'condition',
        label: filters.condition === 'raw' ? 'Raw only' : 'Graded only',
        clear: () => setFilter('condition', 'all'),
      });
    }
    if (filters.minConfidence > 0) {
      chips.push({
        key: 'confidence',
        label: `Match ≥ ${Math.round(filters.minConfidence * 100)}%`,
        clear: () => setFilter('minConfidence', 0),
      });
    }
    if (filters.onlyFreeShipping) {
      chips.push({
        key: 'shipping',
        label: 'Free shipping',
        clear: () => setFilter('onlyFreeShipping', false),
      });
    }
    if (filters.liveOnly) {
      chips.push({
        key: 'liveOnly',
        label: 'Live only',
        clear: () => setFilter('liveOnly', false),
      });
    }
    return chips;
  }, [filters, setFilter]);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await runScan();
    setRefreshing(false);
  }, [runScan]);

  const renderItem = useCallback(
    ({ item }: { item: ScoredListing }) => (
      <OpportunityCard
        listing={item}
        watched={watchlist.includes(item.cardId)}
        onWatch={() => toggleWatch(item.cardId)}
        onPress={() => router.push(`/listing/${item.id}`)}
      />
    ),
    [router, watchlist, toggleWatch]
  );

  return (
    <SlabFrame>
      <FlatList
        style={styles.list}
        data={filtered}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
        contentContainerStyle={styles.listContent}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.accent} />
        }
        ListHeaderComponent={
          <View>
            <View style={styles.topBar}>
              <View style={styles.topBarText}>
                <Text style={styles.topBarTitle}>Deals</Text>
                <Text style={styles.topBarSub}>
                  {filtered.length} opportunities · {stats.live} live · {filtered.length - stats.live}{' '}
                  sample
                </Text>
              </View>
              <Pressable style={styles.scanBtn} onPress={runScan} disabled={scan.status === 'scanning'}>
                {scan.status === 'scanning' ? (
                  <ActivityIndicator size="small" color={colors.bg} />
                ) : (
                  <Radar size={18} color={colors.bg} />
                )}
              </Pressable>
            </View>
            {scan.source ? (
              <View style={styles.sourceRow}>
                <View
                  style={[
                    styles.sourceDot,
                    {
                      backgroundColor:
                        scan.source === 'live'
                          ? colors.green
                          : scan.source === 'mixed'
                            ? colors.amber
                            : colors.textFaint,
                    },
                  ]}
                />
                <Text style={styles.sourceText}>{scanStatusLabel(scan, filtered.length, stats.live)}</Text>
              </View>
            ) : null}

            {scan.status === 'done' && scan.upstreamFetches > 0 ? (
              <Text style={styles.fetchMeta}>
                {scan.upstreamFetches} marketplace request{scan.upstreamFetches === 1 ? '' : 's'} ·{' '}
                {scan.liveSources.length} live source{scan.liveSources.length === 1 ? '' : 's'}
              </Text>
            ) : null}

            {scan.status === 'done' && scan.deviceSources.length > 0 ? (
              <Text style={styles.fetchMeta}>
                Scanned on this phone: {scan.deviceSources.map(labelFor).join(', ')}
              </Text>
            ) : null}

            {scan.status === 'done' && scan.deviceReports.length > 0 ? (
              <View style={styles.reportList}>
                {scan.deviceReports.map((report) => (
                  <View key={report.marketplace} style={styles.reportRow}>
                    <Text style={styles.reportName}>{labelFor(report.marketplace)}</Text>
                    <Text
                      style={[
                        styles.reportValue,
                        { color: report.found > 0 ? colors.green : colors.amber },
                      ]}>
                      {report.found > 0 ? `${report.found} found` : 'no listings'}
                    </Text>
                  </View>
                ))}
              </View>
            ) : null}

            {scan.status === 'scanning' ? (
              <View style={styles.scanBanner}>
                <ActivityIndicator size="small" color={colors.accent} />
                <Text style={styles.scanText}>
                  Scanning {scan.active ? MARKETPLACE_MAP[scan.active].name : 'marketplaces'}…{' '}
                  {scan.scanned.length}/{enabled.length}
                </Text>
              </View>
            ) : null}

            {topDeal ? (
              <View style={styles.hero}>
                <Text style={styles.heroLabel}>BIGGEST OPPORTUNITY RIGHT NOW</Text>
                <Text style={styles.heroTitle} numberOfLines={1}>
                  {topDeal.identity.player} {topDeal.identity.year} {topDeal.identity.set}
                </Text>
                <View style={styles.heroRow}>
                  <Text style={styles.heroRoi}>
                    +{topDeal.roiPct.toFixed(0)}% ROI{topDeal.roiIsEstimate ? ' (EST.)' : ''}
                  </Text>
                  <Text style={styles.heroProfit}>+${Math.round(topDeal.profit).toLocaleString()}</Text>
                  <SourceBadge id={topDeal.marketplace} size="sm" />
                  <View
                    style={[
                      styles.liveTag,
                      topDeal.live ? styles.liveTagLive : styles.liveTagSample,
                    ]}>
                    <Text
                      style={[
                        styles.liveTagText,
                        { color: topDeal.live ? colors.green : colors.textFaint },
                      ]}>
                      {topDeal.live ? 'LIVE LISTING' : 'SAMPLE DATA'}
                    </Text>
                  </View>
                </View>
                <Text style={styles.heroMeta}>
                  Ask ${topDeal.price.toLocaleString()} vs ${Math.round(topDeal.expectedSale).toLocaleString()}{' '}
                  {topDeal.roiIsEstimate ? 'catalog estimate' : 'median comp'}
                  {topDeal.linkKind === 'search' ? ' · opens a marketplace search' : ''}
                </Text>
              </View>
            ) : null}

            <View style={styles.statRow}>
              <Stat label="DEALS" value={String(filtered.length)} />
              <Stat label="LIVE" value={String(stats.live)} accent={stats.live > 0} />
              <Stat label="AVG ROI" value={`${stats.avgRoi.toFixed(0)}%`} />
              <Stat label="POTENTIAL" value={`$${Math.round(stats.totalProfit).toLocaleString()}`} />
            </View>

            {activeFilters.length ? (
              <View style={styles.activeWrap}>
                <Text style={styles.activeLabel}>FILTERS ON</Text>
                <View style={styles.activeRow}>
                  {activeFilters.map((chip) => (
                    <Pressable key={chip.key} style={styles.activeChip} onPress={chip.clear}>
                      <Text style={styles.activeChipText}>{chip.label}</Text>
                      <X size={12} color={colors.accent} />
                    </Pressable>
                  ))}
                  <Pressable style={styles.clearAll} onPress={resetFilters}>
                    <Text style={styles.clearAllText}>Clear all</Text>
                  </Pressable>
                </View>
              </View>
            ) : null}

            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chipRow}>
              {SORT_OPTIONS.map((o) => (
                <Pressable
                  key={o.id}
                  onPress={() => setFilter('sort', o.id)}
                  style={[styles.chip, filters.sort === o.id && styles.chipActive]}>
                  <Text style={[styles.chipText, filters.sort === o.id && styles.chipTextActive]}>{o.label}</Text>
                </Pressable>
              ))}
              <Pressable
                style={[styles.chip, filters.liveOnly && styles.chipActive]}
                onPress={() => setFilter('liveOnly', !filters.liveOnly)}>
                <Text style={[styles.chipText, filters.liveOnly && styles.chipTextActive]}>Live only</Text>
              </Pressable>
              <Pressable
                style={[styles.chip, filters.minRoi > 0 && styles.chipActive]}
                onPress={() => setFilter('minRoi', filters.minRoi > 0 ? 0 : 50)}>
                <Text style={[styles.chipText, filters.minRoi > 0 && styles.chipTextActive]}>
                  Min ROI {filters.minRoi > 0 ? `${filters.minRoi}%` : 'off'}
                </Text>
              </Pressable>
              <Pressable
                style={[styles.chip, filters.onlyFreeShipping && styles.chipActive]}
                onPress={() => setFilter('onlyFreeShipping', !filters.onlyFreeShipping)}>
                <Text style={[styles.chipText, filters.onlyFreeShipping && styles.chipTextActive]}>
                  Free shipping
                </Text>
              </Pressable>
              <Pressable style={styles.chip} onPress={() => router.push('/filters')}>
                <SlidersHorizontal size={13} color={colors.textMuted} />
                <Text style={styles.chipText}>Filters</Text>
              </Pressable>
            </ScrollView>
          </View>
        }
        ListEmptyComponent={
          <EmptyState
            title="No opportunities match your filters"
            body={
              filters.query.trim()
                ? `Nothing matches “${filters.query.trim()}”. Clear the search or loosen the filters below.`
                : 'Loosen the ROI floor, widen the price range, or re-enable marketplaces in Sources to see more deals.'
            }
            actionLabel="Reset filters"
            onAction={resetFilters}
            icon={<Link2 size={28} color={colors.textFaint} />}
          />
        }
      />
    </SlabFrame>
  );
}

function scanStatusLabel(
  scan: {
    source?: string;
    liveSources: string[];
    demoSources: string[];
    liveCount?: number;
    sampleCount?: number;
  },
  filteredCount: number,
  liveCount: number
): string {
  const live = scan.liveSources.length;
  const demo = scan.demoSources.length;
  const sampleCount = Math.max(0, filteredCount - liveCount);

  if (liveCount > 0) {
    const src = scan.liveSources.map(labelFor).join(', ');
    const livePart = `Live — ${liveCount} real listing${liveCount === 1 ? '' : 's'} from ${src}`;
    return sampleCount > 0 ? `${livePart} · ${sampleCount} sample` : livePart;
  }

  if (scan.source === 'live' && live > 0) {
    return `Live scan found ${scan.liveCount ?? 0} listing${
      (scan.liveCount ?? 0) === 1 ? '' : 's'
    }, but none match your filters.`;
  }

  if (filteredCount === 0) {
    return `No opportunities match your filters · ${scan.sampleCount ?? 0} sample listings loaded.`;
  }

  return `Sample dataset — ${sampleCount} illustrative listing${
    sampleCount === 1 ? '' : 's'
  }${demo ? ` across ${demo} source${demo === 1 ? '' : 's'}` : ''}. Run a scan on this phone for real deals.`;
}

function labelFor(id: string): string {
  return MARKETPLACE_MAP[id as keyof typeof MARKETPLACE_MAP]?.name ?? id;
}

function Stat({ label, value, accent }: { label: string; value: string; accent?: boolean }) {
  return (
    <View style={styles.stat}>
      <Text style={[styles.statValue, accent && { color: colors.accent }]}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingBottom: spacing.md,
  },
  topBarText: { flex: 1 },
  topBarTitle: { ...typography.h1, color: colors.text, fontSize: 22 },
  topBarSub: { ...typography.small, color: colors.textFaint, fontSize: 11, marginTop: 1 },
  list: { flex: 1 },
  listContent: { padding: spacing.md, paddingBottom: spacing.xxl },
  sourceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: spacing.md,
  },
  sourceDot: { width: 7, height: 7, borderRadius: 4 },
  sourceText: { ...typography.small, color: colors.textFaint, fontSize: 10.5, flex: 1 },
  fetchMeta: { ...typography.small, color: colors.textFaint, fontSize: 10, marginTop: 3 },
  reportList: {
    marginTop: spacing.sm,
    padding: spacing.sm,
    borderRadius: radius.md,
    backgroundColor: colors.surfaceAlt,
    borderWidth: 1,
    borderColor: colors.border,
    gap: 3,
  },
  reportRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  reportName: { ...typography.small, color: colors.textMuted, fontSize: 11 },
  reportValue: { ...typography.small, fontSize: 11, fontWeight: '700' },
  scanBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    backgroundColor: colors.accentSoft,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.accentBorder,
    padding: spacing.md,
    marginBottom: spacing.md,
  },
  scanText: { ...typography.small, color: colors.accent, flex: 1 },
  scanBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.accent,
    alignItems: 'center',
    justifyContent: 'center',
  },
  hero: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.accentBorder,
    padding: spacing.lg,
    marginBottom: spacing.md,
  },
  heroLabel: { ...typography.tiny, color: colors.accent },
  heroTitle: { ...typography.h2, color: colors.text, marginTop: 6 },
  heroRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, marginTop: spacing.sm, flexWrap: 'wrap' },
  heroRoi: { color: colors.green, fontSize: 20, fontWeight: '800' },
  heroProfit: { color: colors.text, fontSize: 15, fontWeight: '700' },
  heroMeta: { ...typography.small, color: colors.textMuted, marginTop: spacing.sm, lineHeight: 17 },
  liveTag: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: radius.pill,
    borderWidth: 1,
  },
  liveTagLive: { borderColor: colors.green, backgroundColor: colors.greenSoft },
  liveTagSample: { borderColor: colors.border, backgroundColor: colors.surfaceAlt },
  liveTagText: { ...typography.tiny, fontSize: 9, fontWeight: '800', letterSpacing: 0.5 },
  activeWrap: { marginBottom: spacing.sm },
  activeLabel: { ...typography.tiny, color: colors.textFaint, marginBottom: 5 },
  activeRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  activeChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: spacing.sm,
    paddingVertical: 5,
    borderRadius: radius.pill,
    backgroundColor: colors.accentSoft,
    borderWidth: 1,
    borderColor: colors.accentBorder,
  },
  activeChipText: { ...typography.small, color: colors.accent, fontSize: 11 },
  clearAll: {
    paddingHorizontal: spacing.sm,
    paddingVertical: 5,
    justifyContent: 'center',
  },
  clearAllText: { ...typography.small, color: colors.textMuted, fontSize: 11, textDecorationLine: 'underline' },
  statRow: { flexDirection: 'row', gap: spacing.sm, marginBottom: spacing.md },
  stat: {
    flex: 1,
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    paddingVertical: spacing.sm,
    alignItems: 'center',
  },
  statValue: { color: colors.text, fontSize: 15, fontWeight: '800' },
  statLabel: { ...typography.tiny, color: colors.textFaint, marginTop: 2 },
  chipRow: { gap: spacing.sm, paddingVertical: spacing.xs },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: spacing.md,
    paddingVertical: 7,
    borderRadius: radius.pill,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  chipActive: { backgroundColor: colors.accent, borderColor: colors.accent },
  chipText: { ...typography.small, color: colors.textMuted },
  chipTextActive: { color: '#052013' },
});
