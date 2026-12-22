import React, { useMemo } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import { Bookmark, ChevronLeft, ExternalLink, MapPin, ShieldCheck, Star, TrendingUp } from 'lucide-react-native';
import CardArt from '@/src/components/CardArt';
import SourceBadge from '@/src/components/SourceBadge';
import { Pill } from '@/src/components/ui';
import { MARKETPLACE_MAP } from '@/src/constants/marketplaces';
import { colors, radius, spacing, typography } from '@/src/constants/theme';
import { openExternalUrl } from '@/src/lib/openLink';
import { gradeLabel, roiTier } from '@/src/lib/roi';
import { findListing, useAppStore } from '@/src/store/useAppStore';

export default function ListingDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const results = useAppStore((s) => s.results);
  const listingCache = useAppStore((s) => s.listingCache);
  const watchlist = useAppStore((s) => s.watchlist);
  const toggleWatch = useAppStore((s) => s.toggleWatch);
  const addAlert = useAppStore((s) => s.addAlert);

  const listing = useMemo(
    () => findListing(results, listingCache, id),
    [results, listingCache, id]
  );

  if (!listing) {
    return (
      <View style={styles.missing}>
        <Text style={styles.missingTitle}>Listing no longer available</Text>
        <Pressable style={styles.applyBtn} onPress={() => router.back()}>
          <Text style={styles.applyText}>Back to feed</Text>
        </Pressable>
      </View>
    );
  }

  const tier = roiTier(listing.roiPct);
  const grade = gradeLabel(listing);
  const marketplace = MARKETPLACE_MAP[listing.marketplace];
  const watched = watchlist.includes(listing.cardId);

  const openListing = () => {
    void openExternalUrl(listing.url);
  };

  const breakdown = [
    { label: 'Expected sale (median comp)', value: listing.expectedSale, sign: '' },
    { label: `Seller fee (${(marketplace.feeRate * 100).toFixed(1)}%)`, value: -listing.fees, sign: '' },
    { label: 'Outbound shipping', value: -listing.shippingCost, sign: '' },
    { label: 'Your net proceeds', value: listing.netProceeds, sign: '' },
    { label: 'Asking price', value: -listing.price, sign: '' },
    { label: 'Projected profit', value: listing.profit, sign: '' },
  ];

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.body}>
      <Stack.Screen options={{ title: 'Opportunity', headerShown: false }} />

      <Pressable style={styles.backBtn} onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))}>
        <ChevronLeft size={18} color={colors.text} />
      </Pressable>

      <View style={styles.top}>
        <CardArt
          identity={listing.identity}
          grade={listing.condition === 'graded' ? grade : undefined}
          size={130}
          seed={listing.imageSeed}
        />
        <View style={styles.topInfo}>
          <View style={styles.badgeRow}>
            <SourceBadge id={listing.marketplace} showHobby />
            <Pill
              label={listing.live ? 'LIVE LISTING' : 'SAMPLE LISTING'}
              color={listing.live ? colors.green : colors.textMuted}
              bg={listing.live ? colors.greenSoft : colors.surfaceAlt}
              compact
            />
          </View>
          <Text style={styles.player}>{listing.identity.player}</Text>
          <Text style={styles.cardLine}>
            {listing.identity.year} {listing.identity.set} #{listing.identity.cardNumber}
          </Text>
          <Text style={styles.cardLineSub}>
            {listing.identity.parallel} · {listing.identity.sport} · {grade}
          </Text>
          <View style={styles.priceBlock}>
            <Text style={styles.price}>${listing.price.toLocaleString()}</Text>
            <Text style={styles.priceMeta}>
              +${listing.shipping.toFixed(2)} shipping · {listing.seller}
            </Text>
          </View>
        </View>
      </View>

      <View style={[styles.roiCard, tier === 'hot' && { borderColor: colors.accent }]}>
        <View style={styles.roiRow}>
          <View style={styles.flex}>
            <Text style={styles.roiBig}>+{listing.roiPct.toFixed(0)}%</Text>
            <Text style={styles.roiLabel}>PROJECTED ROI</Text>
          </View>
          <View style={styles.flex}>
            <Text style={styles.profitBig}>+${Math.round(listing.profit).toLocaleString()}</Text>
            <Text style={styles.roiLabel}>PROJECTED PROFIT</Text>
          </View>
        </View>
        <Text style={styles.roiHint}>
          Break-even buy price is ${listing.breakEvenPrice.toFixed(2)} — anything under that is profitable.
        </Text>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Comps</Text>
        <View style={styles.compRow}>
          <Comp label="LOW" value={`$${Math.round(listing.comps.low).toLocaleString()}`} />
          <Comp label="MEDIAN" value={`$${Math.round(listing.comps.median).toLocaleString()}`} accent />
          <Comp label="HIGH" value={`$${Math.round(listing.comps.high).toLocaleString()}`} />
          <Comp label="SOLD 90D" value={String(listing.comps.count)} />
        </View>
        <Text style={styles.compsNote}>
          Comps come from the bundled sold-price catalog for this card — a live sold-feed connector is not
          enabled yet.
        </Text>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>P&L breakdown</Text>
        <View style={styles.table}>
          {breakdown.map((row, i) => (
            <View
              key={row.label}
              style={[styles.tableRow, i === breakdown.length - 2 && styles.tableDivider, i === breakdown.length - 1 && styles.tableTotal]}>
              <Text style={styles.tableLabel}>{row.label}</Text>
              <Text
                style={[
                  styles.tableValue,
                  row.value < 0 && { color: colors.textMuted },
                  i === breakdown.length - 1 && { color: listing.profit > 0 ? colors.green : colors.red, fontWeight: '800' },
                ]}>
                {row.value < 0 ? '−' : ''}${Math.abs(Math.round(row.value)).toLocaleString()}
              </Text>
            </View>
          ))}
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Card match confidence</Text>
        <View style={styles.confRow}>
          <Text style={[styles.confValue, listing.matchConfidence >= 0.75 ? { color: colors.green } : { color: colors.amber }]}>
            {Math.round(listing.matchConfidence * 100)}%
          </Text>
          <View style={styles.confBarWrap}>
            <View style={styles.confBar}>
              <View
                style={[
                  styles.confFill,
                  {
                    width: `${Math.round(listing.matchConfidence * 100)}%`,
                    backgroundColor: listing.matchConfidence >= 0.75 ? colors.green : colors.amber,
                  },
                ]}
              />
            </View>
            <Text style={styles.confMeta}>Text + print-line matching</Text>
          </View>
        </View>
        {listing.matchReasons.map((r) => (
          <View key={r} style={styles.reasonRow}>
            <ShieldCheck size={13} color={colors.accent} />
            <Text style={styles.reasonText}>{r}</Text>
          </View>
        ))}
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Seller</Text>
        <View style={styles.sellerRow}>
          <View style={styles.sellerAvatar}>
            <Text style={styles.sellerInitial}>{listing.seller[0].toUpperCase()}</Text>
          </View>
          <View style={styles.flex}>
            <Text style={styles.sellerName}>{listing.seller}</Text>
            <View style={styles.sellerMetaRow}>
              <Star size={12} color={colors.amber} />
              <Text style={styles.sellerMeta}>{listing.sellerRating.toFixed(1)} · {listing.sellerSales} sales</Text>
              <MapPin size={12} color={colors.textFaint} />
              <Text style={styles.sellerMeta}>{listing.location}</Text>
            </View>
          </View>
          <Pill label={`${listing.watchers} watching`} color={colors.textMuted} bg={colors.surfaceAlt} compact />
        </View>
        <Text style={styles.description}>{listing.description}</Text>
        <Text style={styles.rawTitle}>LISTING TITLE AS POSTED</Text>
        <Text style={styles.rawText}>“{listing.title}”</Text>
      </View>

      <View style={styles.actions}>
        <Pressable style={styles.primaryBtn} onPress={openListing}>
          <ExternalLink size={16} color={colors.bg} />
          <Text style={styles.primaryText}>
            {listing.live ? `View listing on ${marketplace.name}` : `Search ${marketplace.name} for this card`}
          </Text>
        </Pressable>
        <Pressable style={styles.secondaryBtn} onPress={() => toggleWatch(listing.cardId)}>
          <Bookmark size={16} color={watched ? colors.accent : colors.text} fill={watched ? colors.accent : 'none'} />
          <Text style={[styles.secondaryText, watched && { color: colors.accent }]}>
            {watched ? 'Watching' : 'Watch card'}
          </Text>
        </Pressable>
        <Pressable
          style={styles.secondaryBtn}
          onPress={() =>
            addAlert({
              title: `${listing.identity.player} ${listing.identity.year}`,
              cardId: listing.cardId,
              query: listing.identity.player,
              minRoi: Math.max(25, Math.round(listing.roiPct / 2)),
              channel: 'push',
              enabled: true,
            })
          }>
          <TrendingUp size={16} color={colors.text} />
          <Text style={styles.secondaryText}>Alert on this card</Text>
        </Pressable>
      </View>
    </ScrollView>
  );
}

function Comp({ label, value, accent }: { label: string; value: string; accent?: boolean }) {
  return (
    <View style={styles.comp}>
      <Text style={[styles.compValue, accent && { color: colors.accent }]}>{value}</Text>
      <Text style={styles.compLabel}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg },
  flex: { flex: 1 },
  body: { padding: spacing.lg, paddingBottom: spacing.xxl },
  backBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.md,
  },
  missing: { flex: 1, backgroundColor: colors.bg, alignItems: 'center', justifyContent: 'center', gap: spacing.lg },
  missingTitle: { ...typography.h3, color: colors.text },
  top: { flexDirection: 'row', gap: spacing.lg },
  topInfo: { flex: 1 },
  badgeRow: { flexDirection: 'row', alignItems: 'center', gap: 6, flexWrap: 'wrap' },
  player: { ...typography.h1, color: colors.text, fontSize: 22, marginTop: spacing.sm },
  cardLine: { ...typography.body, color: colors.textMuted, marginTop: 2 },
  cardLineSub: { ...typography.small, color: colors.textFaint, marginTop: 2 },
  priceBlock: { marginTop: spacing.md },
  price: { color: colors.text, fontSize: 26, fontWeight: '800' },
  priceMeta: { ...typography.small, color: colors.textMuted, marginTop: 2 },
  roiCard: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.lg,
    marginTop: spacing.lg,
  },
  roiRow: { flexDirection: 'row', gap: spacing.lg },
  roiBig: { color: colors.green, fontSize: 30, fontWeight: '800', letterSpacing: -1 },
  profitBig: { color: colors.text, fontSize: 24, fontWeight: '800', letterSpacing: -0.6 },
  roiLabel: { ...typography.tiny, color: colors.textFaint, marginTop: 2 },
  roiHint: { ...typography.small, color: colors.textMuted, marginTop: spacing.md, lineHeight: 17 },
  section: { marginTop: spacing.xl },
  sectionTitle: { ...typography.h3, color: colors.text, marginBottom: spacing.md },
  compRow: { flexDirection: 'row', gap: spacing.sm },
  comp: {
    flex: 1,
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    paddingVertical: spacing.md,
    alignItems: 'center',
  },
  compValue: { color: colors.text, fontSize: 15, fontWeight: '800' },
  compLabel: { ...typography.tiny, color: colors.textFaint, marginTop: 3 },
  compsNote: { ...typography.small, color: colors.textFaint, fontSize: 10.5, marginTop: spacing.sm, lineHeight: 15 },
  table: {
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: spacing.md,
  },
  tableRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  tableDivider: { borderBottomColor: colors.borderStrong },
  tableTotal: { borderBottomWidth: 0 },
  tableLabel: { ...typography.body, color: colors.textMuted },
  tableValue: { color: colors.text, fontWeight: '700' },
  confRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  confValue: { fontSize: 24, fontWeight: '800' },
  confBarWrap: { flex: 1 },
  confBar: { height: 8, borderRadius: 4, backgroundColor: colors.surfaceAlt, overflow: 'hidden' },
  confFill: { height: 8, borderRadius: 4 },
  confMeta: { ...typography.small, color: colors.textFaint, marginTop: 4, fontSize: 10.5 },
  reasonRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: spacing.sm },
  reasonText: { ...typography.small, color: colors.textMuted, fontSize: 11.5, flex: 1 },
  sellerRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  sellerAvatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.surfaceAlt,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sellerInitial: { color: colors.text, fontWeight: '800' },
  sellerName: { ...typography.body, color: colors.text },
  sellerMetaRow: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 2 },
  sellerMeta: { ...typography.small, color: colors.textMuted, fontSize: 10.5 },
  description: { ...typography.body, color: colors.textMuted, marginTop: spacing.md, lineHeight: 19 },
  rawTitle: { ...typography.tiny, color: colors.textFaint, marginTop: spacing.lg },
  rawText: { ...typography.small, color: colors.textMuted, marginTop: 4, fontStyle: 'italic' },
  actions: { marginTop: spacing.xl, gap: spacing.sm },
  primaryBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    backgroundColor: colors.accent,
    borderRadius: radius.pill,
    paddingVertical: spacing.lg,
  },
  primaryText: { color: '#052013', fontWeight: '800', fontSize: 15 },
  secondaryBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    borderWidth: 1,
    borderColor: colors.borderStrong,
    borderRadius: radius.pill,
    paddingVertical: spacing.md,
  },
  secondaryText: { color: colors.text, fontWeight: '700', fontSize: 13 },
  applyBtn: {
    alignItems: 'center',
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.xl,
    borderRadius: radius.pill,
    backgroundColor: colors.accent,
  },
  applyText: { color: '#052013', fontWeight: '800' },
});
