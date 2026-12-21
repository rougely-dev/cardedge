import React, { useMemo, useState } from 'react';
import {
  FlatList,
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  View,
} from 'react-native';
import { Bell, BellRing, Mail, Smartphone, Trash2 } from 'lucide-react-native';
import { EmptyState } from '@/src/components/ui';
import { BrandLogo } from '@/src/components/Brand';
import { colors, radius, spacing, typography } from '@/src/constants/theme';
import { useAppStore } from '@/src/store/useAppStore';

const ROI_PRESETS = [0, 25, 50, 100, 200];

export default function AlertsScreen() {
  const alerts = useAppStore((s) => s.alerts);
  const addAlert = useAppStore((s) => s.addAlert);
  const toggleAlert = useAppStore((s) => s.toggleAlert);
  const removeAlert = useAppStore((s) => s.removeAlert);
  const watchlist = useAppStore((s) => s.watchlist);
  const results = useAppStore((s) => s.results);

  const [query, setQuery] = useState('');
  const [minRoi, setMinRoi] = useState(50);
  const [channel, setChannel] = useState<'push' | 'email'>('push');

  const watchCards = useMemo(
    () =>
      watchlist
        .map((cardId) => results.find((r) => r.cardId === cardId))
        .filter(Boolean)
        .map((r) => r!)
        .filter((r, i, arr) => arr.findIndex((x) => x.cardId === r.cardId) === i),
    [watchlist, results]
  );

  const create = () => {
    addAlert({
      title: query.trim() || 'Any high-ROI deal',
      query: query.trim(),
      minRoi,
      channel,
      enabled: true,
    });
    setQuery('');
  };

  return (
    <View style={styles.container}>
      <FlatList
        data={alerts}
        keyExtractor={(a) => a.id}
        contentContainerStyle={styles.list}
        ListHeaderComponent={
          <View>
            <View style={styles.header}>
              <View style={styles.headerRow}>
                <BrandLogo size={28} />
                <Text style={styles.title}>Alerts</Text>
              </View>
              <Text style={styles.sub}>Get pinged the second a high-ROI listing shows up anywhere</Text>
            </View>

            <View style={styles.card}>
              <Text style={styles.cardTitle}>New alert</Text>
              <TextInput
                value={query}
                onChangeText={setQuery}
                placeholder="Player, set, or leave blank for any deal"
                placeholderTextColor={colors.textFaint}
                style={styles.input}
              />

              <Text style={styles.label}>MINIMUM ROI</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.roiRow}>
                {ROI_PRESETS.map((r) => (
                  <Pressable
                    key={r}
                    onPress={() => setMinRoi(r)}
                    style={[styles.roiChip, minRoi === r && styles.roiChipActive]}>
                    <Text style={[styles.roiText, minRoi === r && styles.roiTextActive]}>
                      {r === 0 ? 'Any' : `${r}%`}
                    </Text>
                  </Pressable>
                ))}
              </ScrollView>

              <Text style={styles.label}>DELIVER VIA</Text>
              <View style={styles.channelRow}>
                <Pressable
                  onPress={() => setChannel('push')}
                  style={[styles.channel, channel === 'push' && styles.channelActive]}>
                  <Smartphone size={14} color={channel === 'push' ? colors.bg : colors.textMuted} />
                  <Text style={[styles.channelText, channel === 'push' && styles.channelTextActive]}>Push</Text>
                </Pressable>
                <Pressable
                  onPress={() => setChannel('email')}
                  style={[styles.channel, channel === 'email' && styles.channelActive]}>
                  <Mail size={14} color={channel === 'email' ? colors.bg : colors.textMuted} />
                  <Text style={[styles.channelText, channel === 'email' && styles.channelTextActive]}>Email</Text>
                </Pressable>
              </View>

              <Pressable style={styles.createBtn} onPress={create}>
                <BellRing size={16} color={colors.bg} />
                <Text style={styles.createText}>Create alert</Text>
              </Pressable>
            </View>

            {watchCards.length ? (
              <View style={styles.card}>
                <Text style={styles.cardTitle}>Quick alert for a watched card</Text>
                {watchCards.map((c) => (
                  <View key={c.cardId} style={styles.quickRow}>
                    <View style={styles.flex}>
                      <Text style={styles.quickTitle}>
                        {c.identity.player} {c.identity.year} {c.identity.set}
                      </Text>
                      <Text style={styles.quickMeta}>
                        Best live deal ${c.price.toLocaleString()} · +{c.roiPct.toFixed(0)}% ROI
                      </Text>
                    </View>
                    <Pressable
                      onPress={() =>
                        addAlert({
                          title: `${c.identity.player} ${c.identity.year}`,
                          cardId: c.cardId,
                          query: c.identity.player,
                          minRoi: 25,
                          channel: 'push',
                          enabled: true,
                        })
                      }
                      style={styles.quickBtn}>
                      <Text style={styles.quickBtnText}>Alert me</Text>
                    </Pressable>
                  </View>
                ))}
              </View>
            ) : null}

            <Text style={styles.listLabel}>YOUR ALERTS</Text>
          </View>
        }
        renderItem={({ item }) => (
          <View style={styles.alertRow}>
            <View style={[styles.alertIcon, item.enabled && { backgroundColor: colors.accentSoft }]}>
              {item.channel === 'push' ? (
                <Bell size={16} color={item.enabled ? colors.accent : colors.textFaint} />
              ) : (
                <Mail size={16} color={item.enabled ? colors.accent : colors.textFaint} />
              )}
            </View>
            <View style={styles.flex}>
              <Text style={styles.alertTitle}>{item.title}</Text>
              <Text style={styles.alertMeta}>
                Min ROI {item.minRoi}% · {item.channel} · {item.triggeredCount} triggered
              </Text>
            </View>
            <Switch
              value={item.enabled}
              onValueChange={() => toggleAlert(item.id)}
              trackColor={{ true: colors.accent, false: colors.borderStrong }}
              thumbColor={colors.bg}
            />
            <Pressable onPress={() => removeAlert(item.id)} hitSlop={8}>
              <Trash2 size={16} color={colors.textFaint} />
            </Pressable>
          </View>
        )}
        ListEmptyComponent={
          <EmptyState
            title="No alerts yet"
            body="Create an alert and we'll notify you the moment a listing beats your ROI threshold on any marketplace — hobby or not."
            icon={<Bell size={28} color={colors.textFaint} />}
          />
        }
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
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
    marginBottom: spacing.md,
    gap: spacing.sm,
  },
  cardTitle: { ...typography.h3, color: colors.text, fontSize: 14 },
  input: {
    backgroundColor: colors.bgElevated,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: spacing.md,
    height: 44,
    color: colors.text,
    fontSize: 14,
  },
  label: { ...typography.tiny, color: colors.textFaint, marginTop: spacing.xs },
  roiRow: { gap: spacing.sm },
  roiChip: {
    paddingHorizontal: spacing.md,
    paddingVertical: 6,
    borderRadius: radius.pill,
    backgroundColor: colors.bgElevated,
    borderWidth: 1,
    borderColor: colors.border,
  },
  roiChipActive: { backgroundColor: colors.accent, borderColor: colors.accent },
  roiText: { ...typography.small, color: colors.textMuted },
  roiTextActive: { color: '#052013' },
  channelRow: { flexDirection: 'row', gap: spacing.sm },
  channel: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: spacing.lg,
    paddingVertical: 8,
    borderRadius: radius.pill,
    backgroundColor: colors.bgElevated,
    borderWidth: 1,
    borderColor: colors.border,
  },
  channelActive: { backgroundColor: colors.accent, borderColor: colors.accent },
  channelText: { ...typography.small, color: colors.textMuted },
  channelTextActive: { color: '#052013' },
  createBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    backgroundColor: colors.accent,
    borderRadius: radius.pill,
    paddingVertical: spacing.md,
    marginTop: spacing.xs,
  },
  createText: { color: '#052013', fontWeight: '800', fontSize: 14 },
  quickRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    paddingTop: spacing.sm,
  },
  quickTitle: { ...typography.body, color: colors.text, fontSize: 13 },
  quickMeta: { ...typography.small, color: colors.textMuted, fontSize: 10.5, marginTop: 2 },
  quickBtn: {
    paddingHorizontal: spacing.md,
    paddingVertical: 6,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.accentBorder,
  },
  quickBtnText: { ...typography.small, color: colors.accent },
  listLabel: { ...typography.tiny, color: colors.textFaint, marginBottom: spacing.sm, marginTop: spacing.sm },
  alertRow: {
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
  alertIcon: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: colors.bgElevated,
    alignItems: 'center',
    justifyContent: 'center',
  },
  alertTitle: { ...typography.body, color: colors.text },
  alertMeta: { ...typography.small, color: colors.textMuted, fontSize: 10.5, marginTop: 2 },
});
