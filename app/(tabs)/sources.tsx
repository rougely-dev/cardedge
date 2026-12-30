import React, { useMemo } from 'react';
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Check, Plug, Store } from 'lucide-react-native';
import SourceBadge from '@/src/components/SourceBadge';
import { Pill } from '@/src/components/ui';
import { BrandLogo } from '@/src/components/Brand';
import { CASUAL_MARKETPLACES, HOBBY_MARKETPLACES, MARKETPLACES } from '@/src/constants/marketplaces';
import { colors, radius, spacing, typography } from '@/src/constants/theme';
import { useAppStore } from '@/src/store/useAppStore';
import { Marketplace } from '@/src/types';

type Preset = 'all' | 'casual' | 'hobby';

export default function SourcesScreen() {
  const router = useRouter();
  const enabled = useAppStore((s) => s.enabled);
  const toggleMarketplace = useAppStore((s) => s.toggleMarketplace);
  const enableAll = useAppStore((s) => s.enableAll);
  const results = useAppStore((s) => s.results);

  const stats = useMemo(() => {
    const map: Record<string, { count: number; best: number; live: boolean }> = {};
    results.forEach((r) => {
      const s = (map[r.marketplace] ??= { count: 0, best: 0, live: false });
      s.count += 1;
      s.best = Math.max(s.best, r.roiPct);
      if (r.live) s.live = true;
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
              color={item.hobbyPlatform ? colors.purple : colors.silver}
              bg={item.hobbyPlatform ? '#241C3D' : colors.surfaceAlt}
              compact
            />
            <Pill
              label={s?.live ? 'LIVE' : 'SAMPLE'}
              color={s?.live ? colors.green : colors.textFaint}
              bg={s?.live ? colors.greenSoft : colors.surfaceAlt}
              compact
            />
          </View>
          <Text style={styles.meta}>
            {(s?.count ?? 0)} listings · best +{(s?.best ?? 0).toFixed(0)}% ROI · fee{' '}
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
              <View style={styles.headerRow}>
                <BrandLogo size={28} />
                <Text style={styles.title}>Sources</Text>
              </View>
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
              <Store size={15} color={colors.accent} />
              <Text style={styles.noteText}>
                Sources marked LIVE pull real listings. Sources marked SAMPLE use the bundled demonstration
                dataset until a connector with API credentials is configured.
              </Text>
            </View>

            <View style={styles.phoneCard}>
              <Text style={styles.phoneTitle}>Free &amp; unlimited: scan peer-to-peer from this phone</Text>
              <Text style={styles.phoneText}>
                Mercari, Depop, Poshmark, Vinted, OfferUp and Whatnot block cloud servers outright, but they
                allow a normal phone on your home connection. Card Edge opens each marketplace inside the app on
                this device, reads the real listings and scores them here — no API key, no proxy, no credits.
              </Text>
              <Text style={styles.phoneNote}>
                Run a scan with the app open on your phone and those sources flip to LIVE with real asking
                prices, sellers and listing links.
              </Text>
            </View>

            <Pressable style={styles.connectBtn} onPress={() => router.push('/connectors')}>
              <Plug size={15} color={colors.accent} />
              <Text style={styles.connectText}>Live data connectors</Text>
            </Pressable>

            <View style={styles.guide}>
              <Text style={styles.guideTitle}>Turn on live data</Text>
              <Text style={styles.guideStep}>
                1. Create a free eBay developer app at developer.ebay.com → get a Client ID and Client Secret.
              </Text>
              <Text style={styles.guideStep}>
                2. Create a free Etsy developer key at developers.etsy.com for an extra live source.
              </Text>
              <Text style={styles.guideStep}>
                3. Paste the keys into the Live data connectors screen and press Save and activate — no redeploy
                needed. Use Test connection to confirm eBay accepts them before you scan.
              </Text>
              <Text style={styles.guideStep}>
                4. For a permanent copy: in Render, cardedge → Environment → add EBAY_CLIENT_ID,
                EBAY_CLIENT_SECRET (and ETSY_API_KEY), then Save &amp; Redeploy. No code change needed.
              </Text>
              <Text style={styles.guideStep}>
                5. Mercari, Depop, Poshmark, Vinted, OfferUp, Whatnot and Facebook Groups block cloud servers
                outright. On a phone they work fine — Card Edge scans them from this device for free. To pull
                real listings from the hosted server instead, add a residential proxy key to Render — either
                SCRAPINGBEE_API_KEY, or NOVADA_API_KEY together with NOVADA_PROXY_URL.
              </Text>
              <Text style={styles.guideStep}>
                Without either the phone scanner or a proxy those sources stay on the sample dataset, but their
                buttons still open a real search on the marketplace for the exact card.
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
  headerRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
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
    backgroundColor: colors.accentSoft,
    borderColor: colors.accentBorder,
    borderWidth: 1,
    borderRadius: radius.md,
    padding: spacing.md,
    marginBottom: spacing.md,
  },
  noteText: { ...typography.small, color: colors.textMuted, fontSize: 11, flex: 1, lineHeight: 16 },
  phoneCard: {
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.accentBorder,
    padding: spacing.md,
    marginBottom: spacing.md,
    gap: 6,
  },
  phoneTitle: { ...typography.h3, color: colors.accent, fontSize: 14 },
  phoneText: { ...typography.small, color: colors.textMuted, fontSize: 11.5, lineHeight: 17 },
  phoneNote: { ...typography.small, color: colors.textFaint, fontSize: 10.5, lineHeight: 15 },
  connectBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    backgroundColor: colors.accentSoft,
    borderColor: colors.accentBorder,
    borderWidth: 1,
    borderRadius: radius.pill,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.lg,
    marginBottom: spacing.md,
    alignSelf: 'flex-start',
  },
  connectText: { ...typography.body, color: colors.accent, fontWeight: '700', fontSize: 13 },
  guide: {
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
    marginBottom: spacing.md,
    gap: 6,
  },
  guideTitle: { ...typography.h3, color: colors.text, fontSize: 14, marginBottom: 2 },
  guideStep: { ...typography.small, color: colors.textMuted, fontSize: 11, lineHeight: 16 },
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
  checkOn: { backgroundColor: colors.accent, borderColor: colors.accent },
  nameRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  name: { ...typography.h3, color: colors.text, fontSize: 14 },
  nameOff: { color: colors.textFaint },
  meta: { ...typography.small, color: colors.textMuted, fontSize: 10.5, marginTop: 3 },
  right: { alignItems: 'flex-end' },
});
