import React from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';
import { colors, radius, spacing, typography } from '@/src/constants/theme';

export function Pill({
  label,
  color = colors.textMuted,
  bg = colors.surfaceAlt,
  border,
  compact,
}: {
  label: string;
  color?: string;
  bg?: string;
  border?: string;
  compact?: boolean;
}) {
  return (
    <View
      style={[
        styles.pill,
        { backgroundColor: bg, borderColor: border ?? 'transparent' },
        compact && styles.pillCompact,
      ]}>
      <Text style={[styles.pillText, { color }, compact && styles.pillTextCompact]} numberOfLines={1}>
        {label}
      </Text>
    </View>
  );
}

export function SectionHeader({
  title,
  subtitle,
  right,
}: {
  title: string;
  subtitle?: string;
  right?: React.ReactNode;
}) {
  return (
    <View style={styles.sectionHeader}>
      <View style={styles.flex}>
        <Text style={styles.sectionTitle}>{title}</Text>
        {subtitle ? <Text style={styles.sectionSubtitle}>{subtitle}</Text> : null}
      </View>
      {right}
    </View>
  );
}

export function EmptyState({
  title,
  body,
  actionLabel,
  onAction,
  icon,
}: {
  title: string;
  body: string;
  actionLabel?: string;
  onAction?: () => void;
  icon?: React.ReactNode;
}) {
  return (
    <View style={styles.empty}>
      {icon ? <View style={styles.emptyIcon}>{icon}</View> : null}
      <Text style={styles.emptyTitle}>{title}</Text>
      <Text style={styles.emptyBody}>{body}</Text>
      {actionLabel && onAction ? (
        <Pressable style={styles.emptyAction} onPress={onAction}>
          <Text style={styles.emptyActionText}>{actionLabel}</Text>
        </Pressable>
      ) : null}
    </View>
  );
}

export function Skeleton({ height = 16, width = '100%', style }: { height?: number; width?: any; style?: any }) {
  return <View style={[styles.skeleton, { height, width }, style]} />;
}

export function Loader({ label }: { label?: string }) {
  return (
    <View style={styles.loader}>
      <ActivityIndicator color={colors.accent} />
      {label ? <Text style={styles.loaderText}>{label}</Text> : null}
    </View>
  );
}

export function Divider() {
  return <View style={styles.divider} />;
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  pill: {
    paddingHorizontal: spacing.sm,
    paddingVertical: 4,
    borderRadius: radius.pill,
    borderWidth: 1,
    alignSelf: 'flex-start',
  },
  pillCompact: { paddingHorizontal: 6, paddingVertical: 2 },
  pillText: { fontSize: 11, fontWeight: '700' },
  pillTextCompact: { fontSize: 10 },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    marginBottom: spacing.md,
    gap: spacing.md,
  },
  sectionTitle: { ...typography.h2, color: colors.text },
  sectionSubtitle: { ...typography.small, color: colors.textMuted, marginTop: 2 },
  empty: { alignItems: 'center', paddingVertical: spacing.xxl, paddingHorizontal: spacing.xl },
  emptyIcon: { marginBottom: spacing.md, opacity: 0.85 },
  emptyTitle: { ...typography.h3, color: colors.text, marginBottom: spacing.xs },
  emptyBody: { ...typography.body, color: colors.textMuted, textAlign: 'center', lineHeight: 20 },
  emptyAction: {
    marginTop: spacing.lg,
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.md,
    borderRadius: radius.pill,
    backgroundColor: colors.accent,
  },
  emptyActionText: { color: '#052013', fontWeight: '800', fontSize: 14 },
  skeleton: { backgroundColor: colors.surfaceAlt, borderRadius: radius.sm, opacity: 0.6 },
  loader: { alignItems: 'center', paddingVertical: spacing.xl, gap: spacing.sm },
  loaderText: { color: colors.textMuted, fontSize: 13, fontWeight: '600' },
  divider: { height: 1, backgroundColor: colors.border },
});
