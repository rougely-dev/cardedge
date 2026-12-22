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
import { Link2, Radar, SlidersHorizontal } from 'lucide-react-native';
import OpportunityCard from '@/src/components/OpportunityCard';
import SourceBadge from '@/src/components/SourceBadge';
import { BrandBanner, BrandLogo } from '@/src/components/Brand';
import { EmptyState } from '@/src/components/ui';
import { MARKETPLACE_MAP } from '@/src/constants/marketplaces';
import { colors, radius, spacing, typography } from '@/src/constants/theme';
import { matchesQuery, useAppStore } from '@/src/store/useAppStore';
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
  const scan = useAppStore((s) => s.scan);
  const runScan = useAppStore((s) => s.runScan);
  const watchlist = useAppStore((s) => s.watchlist);
  const toggleWatch = useAppStore((s) => s.toggleWatch);
  const [refreshing, setRefreshing] = useState(false);

  const filtered = useMemo(() => {
    const out = results.filter((r) => {
      if (!enabled.includes(r.marketplace)) return false;
      if (r.roiPct < filters.minRoi) return false;
      if (r.price < filters.minPrice || r.price > filters.maxPrice) return false;
      if (filters.minConfidence > 0 && r.matchConfidence < filters.minConfidence) return false;
      if (filters.condition !== 'all' && r.condition !== filters.condition) return false;
      if (filters.sports.length && !filters.sports.includes(r.identity.sport)) return false;
      if (filters.onlyFreeShipping && r.shipping !== 0) return false;
      if (!matchesQuery(r, filters.query)) return false;
      return true;
    });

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
    return sorted;
  }, [results, enabled, filters]);

  const stats = useMemo(() => {
    const sources = new Set(filtered.map((f) => f.marketplace));
    const avgRoi = filtered.length ? filtered.reduce((a, b) => a + b.roiPct, 0) / filtered.length : 0;
    const totalProfit = filtered.reduce((a, b) => a + b.profit, 0);
    return { sources: sources.size, avgRoi, totalProfit };
  }, [filtered]);

  const topDeal = filtered[0];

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
        onOpen={() => router.push(`/listing/${item.id}`)}
      />
    ),
    [router, watchlist, toggleWatch]
  );

  return (
    <View style={styles.container}>
      <FlatList
        data={filtered}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
        contentContainerStyle={styles.list}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.accent} />
        }
        ListHeaderComponent={
          <View>
            <BrandBanner style={styles.banner} />

            <View style={styles.header}>
              <View style={styles.brandRow}>
                <BrandLogo size={40} />
                <View style={styles.flex}>
                  <Text style={styles.brand}>Card Edge</Text>
                  <Text style={styles.brandSub}>High-ROI sports card radar</Text>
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
                  <Text style={styles.sourceText}>{scanStatusLabel(scan)}</Text>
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
                    <Text style={styles.heroRoi}>+{topDeal.roiPct.toFixed(0)}% ROI</Text>
                    <Text style={styles.heroProfit}>+${Math.round(topDeal.profit).toLocaleString()}</Text>
                    <SourceBadge id={topDeal.marketplace} size="sm" />
                  </View>
                  <Text style={styles.heroMeta}>
                    Ask ${topDeal.price.toLocaleString()} vs ${Math.round(topDeal.expectedSale).toLocaleString()}{' '}
                    median comp · {topDeal.comps.count} recent sales
                  </Text>
                </View>
              ) : null}

              <View style={styles.statRow}>
                <Stat label="DEALS" value={String(filtered.length)} />
                <Stat label="SOURCES" value={String(stats.sources)} />
                <Stat label="AVG ROI" value={`${stats.avgRoi.toFixed(0)}%`} accent />
                <Stat label="POTENTIAL" value={`$${Math.round(stats.totalProfit).toLocaleString()}`} />
              </View>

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
          </View>
        }
        ListEmptyComponent={
          <EmptyState
            title="No opportunities match your filters"
            body="Loosen the ROI floor, widen the price range, or re-enable marketplaces in Sources to see more deals."
            actionLabel="Reset filters"
            onAction={() => useAppStore.getState().resetFilters()}
            icon={<Link2 size={28} color={colors.textFaint} />}
          />
        }
      />
    </View>
  );
}

function scanStatusLabel(scan: { source?: string; liveSources: string[]; demoSources: string[] }): string {
  const live = scan.liveSources.length;
  const demo = scan.demoSources.length;
  if (scan.source === 'live') {
    return `Live data — ${scan.liveSources.map(labelFor).join(', ')}`;
  }
  if (scan.source === 'mixed') {
    return `Live: ${scan.liveSources.map(labelFor).join(', ')} · Sample data for ${demo} other source${demo === 1 ? '' : 's'}`;
  }
  return 'Sample dataset — no live marketplace credentials configured yet';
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
  container: { flex: 1, backgroundColor: colors.bg },
  flex: { flex: 1 },
  list: { padding: spacing.lg, paddingBottom: spacing.xxl },
  header: { marginBottom: spacing.md },
  brandRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, marginBottom: spacing.lg },
  banner: { marginBottom: spacing.lg },
  brand: { ...typography.h1, color: colors.text, fontSize: 24 },
  brandSub: { ...typography.small, color: colors.textMuted, marginTop: 1 },
  scanBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.accent,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sourceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: spacing.md,
  },
  sourceDot: { width: 7, height: 7, borderRadius: 4 },
  sourceText: { ...typography.small, color: colors.textFaint, fontSize: 10.5, flex: 1 },
  fetchMeta: { ...typography.small, color: colors.textFaint, fontSize: 10, marginTop: 3 },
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
