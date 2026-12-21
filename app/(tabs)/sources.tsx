import React, { useMemo } from 'react';
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { Check, Store } from 'lucide-react-native';
import SourceBadge from '@/src/components/SourceBadge';
import { Pill } from '@/src/components/ui';
import { CASUAL_MARKETPLACES, HOBBY_MARKETPLACES, MARKETPLACES } from '@/src/constants/marketplaces';
import { colors, radius, spacing, typography } from '@/src/constants/theme';
import { useAppStore } from '@/src/store/useAppStore';
import { Marketplace } from '@/src/types';

type Preset = 'all' | 'casual' | 'hobby';

export default function SourcesScreen() {
  const enabled = useAppStore((s) => s.enabled);
  const toggleMarketplace = useAppStore((s) => s.toggleMarketplace);
  const enableAll = useAppStore((s) => s.enableAll);
  const results = useAppStore((s) => s.results);

  const stats = useMemo(() => {
    const map: Record<string, { count: number; best: number }> = {};
    results.forEach((r) => {
      const s = (map[r.marketplace] ??= { count: 0, best: 0 });
      s.count += 1;
      s.best = Math.max(s.best, r.roiPct);
    });
    return map;
  }, [results]);

  const applyPreset = (preset: Preset) => {
    if (preset === 'all') {
      enableAll();
      return;
    }
    const target = preset === 'casual' ? CASUAL_MARKETPLACES : HOBBY_MARKETPLACES;
    MARKETPLACES.forEach((m) => {
      const shouldBeOn = target.includes(m.id);
      const isOn = enabled.includes(m.id);
      if (shouldBeOn !== isOn) toggleMarketplace(m.id);
    });
  };

  const renderItem = ({ item }: { item: Marketplace }) => {
    const on = enabled.includes(item.id);
    const s = stats[item.id];
    return (
      <Pressable style={[styles.row, on && styles.rowOn]} onPress={() => toggleMarketplace(item.id)}>
        <View style={[styles.check, on && styles.checkOn]}>
          {on ? <Check size={14} color={colors.bg} /> : null}
        </View>
        <View style={styles.flex}>
          <View style={styles.nameRow}>
            <Text style={[styles.name, !on && styles.nameOff]}>{item.name}</Text>
            <Pill
              label={item.category.toUpperCase()}
              color={item.hobbyPlatform ? colors.purple : colors.green}
              bg={item.hobbyPlatform ? '#241C3D' : colors.greenSoft}
              compact
            />
          </View>
          <Text style={styles.meta}>
            {(s?.count ?? 0)} live listings · best +{(s?.best ?? 0).toFixed(0)}% ROI · fee{' '}
            {(item.feeRate * 100).toFixed(1)}%{item.feeFlat ? ` + $${item.feeFlat}` : ''} · ship $
            {item.typicalShipping.toFixed(2)}
          </Text>
        </View>
        <View style={styles.right}>
          <SourceBadge id={item.id} size="sm" />
        </View>
      </Pressable>
    );
  };

  return (
    <View style={styles.container}>
      <FlatList
        data={MARKETPLACES}
        keyExtractor={(m) => m.id}
        contentContainerStyle={styles.list}
        ListHeaderComponent={
          <View>
            <View style={styles.header}>
              <Text style={styles.title}>Sources</Text>
              <Text style={styles.sub}>
                {enabled.length} of {MARKETPLACES.length} marketplaces being scanned
              </Text>
            </View>

            <View style={styles.presetRow}>
              <Pressable style={styles.preset} onPress={() => applyPreset('all')}>
                <Text style={styles.presetText}>All sources</Text>
              </Pressable>
              <Pressable style={styles.preset} onPress={() => applyPreset('casual')}>
                <Text style={styles.presetText}>Peer-to-peer only</Text>
              </Pressable>
              <Pressable style={styles.preset} onPress={() => applyPreset('hobby')}>
                <Text style={styles.presetText}>Hobby only</Text>
              </Pressable>
            </View>

            <View style={styles.note}>
              <Store size={15} color={colors.green} />
              <Text style={styles.noteText}>
                Casual platforms (Mercari, Depop, FB Marketplace, OfferUp, Poshmark, Craigslist, Vinted, Whatnot)
                are where sellers most often underprice a card — that's where the biggest ROI lives.
              </Text>
            </View>
          </View>
        }
        renderItem={renderItem}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg },
  flex: { flex: 1 },
  list: { padding: spacing.lg, paddingBottom: spacing.xxl },
  header: { marginBottom: spacing.md },
  title: { ...typography.h1, color: colors.text },
  sub: { ...typography.small, color: colors.textMuted, marginTop: 2 },
  presetRow: { flexDirection: 'row', gap: spacing.sm, marginBottom: spacing.md, flexWrap: 'wrap' },
  preset: {
    paddingHorizontal: spacing.md,
    paddingVertical: 7,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  presetText: { ...typography.small, color: colors.textMuted },
  note: {
    flexDirection: 'row',
    gap: spacing.sm,
    backgroundColor: colors.greenSoft,
    borderColor: colors.greenBorder,
    borderWidth: 1,
    borderRadius: radius.md,
    padding: spacing.md,
    marginBottom: spacing.md,
  },
  noteText: { ...typography.small, color: colors.textMuted, fontSize: 11, flex: 1, lineHeight: 16 },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
    marginBottom: spacing.sm,
  },
  rowOn: { borderColor: colors.borderStrong, backgroundColor: colors.surfaceAlt },
  check: {
    width: 24,
    height: 24,
    borderRadius: 6,
    borderWidth: 1.5,
    borderColor: colors.borderStrong,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkOn: { backgroundColor: colors.green, borderColor: colors.green },
  nameRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  name: { ...typography.h3, color: colors.text, fontSize: 14 },
  nameOff: { color: colors.textFaint },
  meta: { ...typography.small, color: colors.textMuted, fontSize: 10.5, marginTop: 3 },
  right: { alignItems: 'flex-end' },
});
