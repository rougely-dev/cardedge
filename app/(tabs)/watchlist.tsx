import React, { useMemo } from 'react';
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Bell, Bookmark, Trash2 } from 'lucide-react-native';
import OpportunityCard from '@/src/components/OpportunityCard';
import { EmptyState } from '@/src/components/ui';
import { BrandLogo } from '@/src/components/Brand';
import { colors, radius, spacing, typography } from '@/src/constants/theme';
import { useAppStore } from '@/src/store/useAppStore';

export default function WatchlistScreen() {
  const router = useRouter();
  const results = useAppStore((s) => s.results);
  const enabled = useAppStore((s) => s.enabled);
  const watchlist = useAppStore((s) => s.watchlist);
  const toggleWatch = useAppStore((s) => s.toggleWatch);
  const savedSearches = useAppStore((s) => s.savedSearches);
  const removeSavedSearch = useAppStore((s) => s.removeSavedSearch);

  const watched = useMemo(() => {
    const best = new Map<string, (typeof results)[number]>();
    results
      .filter((r) => enabled.includes(r.marketplace) && watchlist.includes(r.cardId))
      .forEach((r) => {
        const current = best.get(r.cardId);
        if (!current || r.roiPct > current.roiPct) best.set(r.cardId, r);
      });
    return [...best.values()].sort((a, b) => b.roiPct - a.roiPct);
  }, [results, enabled, watchlist]);

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View style={styles.headerRow}>
          <BrandLogo size={28} />
          <Text style={styles.title}>Watchlist</Text>
        </View>
        <Text style={styles.sub}>Cards you track, with the best live deal for each</Text>
      </View>

      <FlatList
        data={watched}
        keyExtractor={(i) => i.id}
        contentContainerStyle={styles.list}
        ListHeaderComponent={
          savedSearches.length ? (
            <View style={styles.savedSection}>
              <View style={styles.savedHeader}>
                <Bell size={14} color={colors.textMuted} />
                <Text style={styles.savedTitle}>Saved searches</Text>
              </View>
              {savedSearches.map((s) => (
                <View key={s.id} style={styles.savedRow}>
                  <View style={styles.flex}>
                    <Text style={styles.savedQuery}>{s.query}</Text>
                    <Text style={styles.savedMeta}>
                      {s.matches} matches · min ROI {s.minRoi}% · {s.marketplaces.length} sources
                    </Text>
                  </View>
                  <Pressable onPress={() => removeSavedSearch(s.id)} hitSlop={8}>
                    <Trash2 size={16} color={colors.textFaint} />
                  </Pressable>
                </View>
              ))}
            </View>
          ) : undefined
        }
        renderItem={({ item }) => (
          <OpportunityCard
            listing={item}
            watched
            onWatch={() => toggleWatch(item.cardId)}
            onPress={() => router.push(`/listing/${item.id}`)}
            onOpen={() => router.push(`/listing/${item.id}`)}
          />
        )}
        ListEmptyComponent={
          <EmptyState
            title="Nothing on your watchlist yet"
            body="Tap the bookmark on any deal to track that card. We'll keep surfacing the highest-ROI listing for it across every enabled marketplace."
            actionLabel="Browse opportunities"
            onAction={() => router.push('/')}
            icon={<Bookmark size={28} color={colors.textFaint} />}
          />
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg },
  flex: { flex: 1 },
  header: { padding: spacing.lg, paddingBottom: spacing.sm },
  headerRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  title: { ...typography.h1, color: colors.text },
  sub: { ...typography.small, color: colors.textMuted, marginTop: 2 },
  list: { paddingHorizontal: spacing.lg, paddingBottom: spacing.xxl },
  savedSection: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
    marginBottom: spacing.md,
    gap: spacing.sm,
  },
  savedHeader: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  savedTitle: { ...typography.h3, color: colors.text, fontSize: 14 },
  savedRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    paddingTop: spacing.sm,
  },
  savedQuery: { ...typography.body, color: colors.text },
  savedMeta: { ...typography.small, color: colors.textMuted, fontSize: 10.5, marginTop: 2 },
});
