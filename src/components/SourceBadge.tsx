import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { MARKETPLACE_MAP } from '@/src/constants/marketplaces';
import { colors, radius, spacing, typography } from '@/src/constants/theme';
import { MarketplaceId } from '@/src/types';

export default function SourceBadge({
  id,
  size = 'md',
  showHobby = false,
}: {
  id: MarketplaceId;
  size?: 'sm' | 'md';
  showHobby?: boolean;
}) {
  const m = MARKETPLACE_MAP[id];
  const small = size === 'sm';
  return (
    <View
      style={[
        styles.badge,
        small && styles.badgeSmall,
        { borderColor: `${m.color}66`, backgroundColor: `${m.color}1F` },
      ]}>
      <View style={[styles.dot, small && styles.dotSmall, { backgroundColor: m.color }]} />
      <Text style={[styles.name, small && styles.nameSmall, { color: m.color }]} numberOfLines={1}>
        {m.shortName}
      </Text>
      {showHobby && m.hobbyPlatform ? (
        <Text style={[styles.tag, small && styles.nameSmall]}>HOBBY</Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: spacing.sm,
    paddingVertical: 4,
    borderRadius: radius.pill,
    borderWidth: 1,
  },
  badgeSmall: { paddingHorizontal: 6, paddingVertical: 2, gap: 4 },
  dot: { width: 6, height: 6, borderRadius: 3 },
  dotSmall: { width: 5, height: 5, borderRadius: 3 },
  name: { ...typography.small, fontSize: 11 },
  nameSmall: { fontSize: 10 },
  tag: { ...typography.tiny, color: colors.textFaint, marginLeft: 2 },
});
