import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Bookmark, ExternalLink, ShieldCheck } from 'lucide-react-native';
import CardArt from '@/src/components/CardArt';
import SourceBadge from '@/src/components/SourceBadge';
import { Pill } from '@/src/components/ui';
import { colors, radius, spacing, typography } from '@/src/constants/theme';
import { openExternalUrl } from '@/src/lib/openLink';
import { gradeLabel, roiTier } from '@/src/lib/roi';
import { ScoredListing } from '@/src/types';

const TIER_COLOR: Record<string, string> = {
  hot: colors.accent,
  strong: '#7BE8A6',
  solid: colors.amber,
  thin: colors.textMuted,
};

export default function OpportunityCard({
  listing,
  onPress,
  onWatch,
  watched,
}: {
  listing: ScoredListing;
  onPress: () => void;
  onWatch: () => void;
  watched: boolean;
}) {
  const tier = roiTier(listing.roiPct);
  const tierColor = TIER_COLOR[tier];
  const grade = listing.condition === 'graded' ? gradeLabel(listing) : undefined;
  const discount = Math.round((1 - listing.price / listing.expectedSale) * 100);
  // The comps behind the ROI are reference estimates until a real sold-comps
  // source is connected, so every derived number is labelled as one.
  const estimate = listing.roiIsEstimate;
  const estMark = estimate ? ' (EST.)' : '';
  const searchLink = listing.linkKind === 'search';

  return (
    <Pressable style={styles.card} onPress={onPress}>
      <View style={styles.topRow}>
        <CardArt identity={listing.identity} grade={grade?.replace('Raw / Ungraded', '')} size={72} seed={listing.imageSeed} />
        <View style={styles.info}>
          <View style={styles.badgeRow}>
            <SourceBadge id={listing.marketplace} size="sm" />
            <Pill
              label={`${Math.round(listing.matchConfidence * 100)}% match`}
              color={listing.matchConfidence >= 0.75 ? colors.green : colors.amber}
              bg={listing.matchConfidence >= 0.75 ? colors.greenSoft : '#3A2E12'}
              compact
            />
            {listing.shipping === 0 ? (
              <Pill label="FREE SHIP" color={colors.blue} bg="#12243C" compact />
            ) : null}
            <Pill
              label={listing.live ? 'LIVE' : 'SAMPLE'}
              color={listing.live ? colors.green : colors.textFaint}
              bg={listing.live ? colors.greenSoft : colors.surfaceAlt}
              compact
            />
            {searchLink ? (
              <Pill label="SEARCH LINK" color={colors.amber} bg="#3A2E12" compact />
            ) : null}
          </View>
          <Text style={styles.title} numberOfLines={2}>
            {listing.identity.player} · {listing.identity.year} {listing.identity.set}
          </Text>
          <Text style={styles.sub} numberOfLines={1}>
            #{listing.identity.cardNumber} · {listing.identity.parallel} · {grade ?? 'Raw'}
          </Text>
          <View style={styles.priceRow}>
            <Text style={styles.price}>${listing.price.toLocaleString()}</Text>
            <Text style={styles.asking}>ASK</Text>
            <Text style={styles.arrow}>→</Text>
            <Text style={styles.expected}>
              ${listing.expectedSale.toLocaleString()} {estimate ? 'est. comp' : 'comp'}
            </Text>
          </View>
        </View>
        <Pressable
          hitSlop={10}
          onPress={onWatch}
          style={styles.watchBtn}
          accessibilityLabel="Toggle watchlist">
          <Bookmark size={18} color={watched ? colors.accent : colors.textFaint} fill={watched ? colors.accent : 'transparent'} />
        </Pressable>
      </View>

      <View style={[styles.roiBand, { borderColor: `${tierColor}55`, backgroundColor: `${tierColor}14` }]}>
        <View style={styles.roiLeft}>
          <Text style={[styles.roi, { color: tierColor }]}>+{listing.roiPct.toFixed(0)}%</Text>
          <Text style={styles.roiLabel}>PROJECTED ROI{estMark}</Text>
        </View>
        <View style={styles.roiMid}>
          <Text style={[styles.profit, { color: tierColor }]}>
            +${Math.round(listing.profit).toLocaleString()}
          </Text>
          <Text style={styles.roiLabel}>PROFIT{estMark}</Text>
        </View>
        <View style={styles.roiMid}>
          <Text style={styles.comps}>${Math.round(listing.comps.low).toLocaleString()}–${Math.round(listing.comps.high).toLocaleString()}</Text>
          <Text style={styles.roiLabel}>{estimate ? 'CATALOG ESTIMATE' : `${listing.comps.count} SOLD`}</Text>
        </View>
        <View style={styles.roiMid}>
          <Text style={styles.comps}>{discount > 0 ? `-${discount}%` : `+${-discount}%`}</Text>
          <Text style={styles.roiLabel}>VS COMPS</Text>
        </View>
        <Pressable
          style={styles.linkBtn}
          onPress={() => void openExternalUrl(listing.url)}
          accessibilityLabel={
            searchLink ? 'Search the marketplace for this card' : 'Open listing on marketplace'
          }
          hitSlop={8}>
          <ExternalLink size={14} color={colors.bg} />
        </Pressable>
      </View>

      <View style={styles.footer}>
        <ShieldCheck size={12} color={colors.textFaint} />
        <Text style={styles.footerText} numberOfLines={1}>
          {listing.matchReasons[0]} · fees ${listing.fees.toFixed(2)} + ship ${listing.shippingCost.toFixed(2)} · {listing.location}
        </Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
    marginBottom: spacing.md,
  },
  topRow: { flexDirection: 'row', gap: spacing.md },
  info: { flex: 1, justifyContent: 'center' },
  badgeRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 6, flexWrap: 'wrap' },
  title: { ...typography.h3, color: colors.text, fontSize: 15 },
  sub: { ...typography.small, color: colors.textMuted, marginTop: 2 },
  priceRow: { flexDirection: 'row', alignItems: 'baseline', gap: 6, marginTop: 8, flexWrap: 'wrap' },
  price: { color: colors.text, fontSize: 19, fontWeight: '800' },
  asking: { ...typography.tiny, color: colors.textFaint },
  arrow: { color: colors.textFaint, fontSize: 13 },
  expected: { ...typography.small, color: colors.textMuted },
  watchBtn: { padding: 4 },
  roiBand: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: radius.md,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
    marginTop: spacing.md,
    gap: spacing.md,
    flexWrap: 'wrap',
  },
  roiLeft: { minWidth: 62, flexGrow: 1 },
  roiMid: { flexGrow: 1, flexBasis: 68, minWidth: 62 },
  roi: { fontSize: 20, fontWeight: '800', letterSpacing: -0.5 },
  profit: { fontSize: 16, fontWeight: '800' },
  comps: { color: colors.text, fontSize: 13, fontWeight: '700' },
  roiLabel: { ...typography.tiny, color: colors.textFaint, marginTop: 1 },
  linkBtn: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: colors.accent,
    alignItems: 'center',
    justifyContent: 'center',
  },
  footer: { flexDirection: 'row', alignItems: 'center', gap: 5, marginTop: spacing.sm },
  footerText: { ...typography.small, color: colors.textFaint, fontSize: 10.5, flex: 1 },
});
