import React, { useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useRouter } from 'expo-router';
import { X } from 'lucide-react-native';
import { colors, radius, spacing, typography } from '@/src/constants/theme';
import { useAppStore } from '@/src/store/useAppStore';
import { Sport } from '@/src/types';

const SPORTS: Sport[] = [
  'Baseball',
  'Basketball',
  'Football',
  'Hockey',
  'Soccer',
  'MMA',
  'Racing',
  'Wrestling',
];

const ROI_STEPS = [0, 25, 50, 75, 100, 150, 200, 300];

export default function FiltersScreen() {
  const router = useRouter();
  const filters = useAppStore((s) => s.filters);
  const setFilter = useAppStore((s) => s.setFilter);
  const resetFilters = useAppStore((s) => s.resetFilters);

  const [minPrice, setMinPrice] = useState(String(filters.minPrice));
  const [maxPrice, setMaxPrice] = useState(String(filters.maxPrice));

  const toggleSport = (sport: Sport) => {
    const next = filters.sports.includes(sport)
      ? filters.sports.filter((s) => s !== sport)
      : [...filters.sports, sport];
    setFilter('sports', next);
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <View style={styles.header}>
        <Text style={styles.title}>Filters</Text>
        <Pressable onPress={() => router.back()} hitSlop={10} style={styles.close}>
          <X size={18} color={colors.textMuted} />
        </Pressable>
      </View>

      <ScrollView contentContainerStyle={styles.body}>
        <Text style={styles.label}>MINIMUM ROI %</Text>
        <View style={styles.roiRow}>
          {ROI_STEPS.map((r) => (
            <Pressable
              key={r}
              onPress={() => setFilter('minRoi', r)}
              style={[styles.roiChip, filters.minRoi === r && styles.roiChipActive]}>
              <Text style={[styles.roiText, filters.minRoi === r && styles.roiTextActive]}>
                {r === 0 ? 'Any' : `${r}%`}
              </Text>
            </Pressable>
          ))}
        </View>

        <Text style={styles.label}>ASKING PRICE RANGE</Text>
        <View style={styles.priceRow}>
          <View style={styles.priceBox}>
            <TextInput
              value={minPrice}
              onChangeText={(v) => {
                setMinPrice(v);
                setFilter('minPrice', Number(v.replace(/[^0-9]/g, '')) || 0);
              }}
              keyboardType="numeric"
              placeholder="$ Min"
              placeholderTextColor={colors.textFaint}
              style={styles.priceInput}
            />
          </View>
          <Text style={styles.dash}>—</Text>
          <View style={styles.priceBox}>
            <TextInput
              value={maxPrice}
              onChangeText={(v) => {
                setMaxPrice(v);
                setFilter('maxPrice', Number(v.replace(/[^0-9]/g, '')) || 0);
              }}
              keyboardType="numeric"
              placeholder="$ Max"
              placeholderTextColor={colors.textFaint}
              style={styles.priceInput}
            />
          </View>
        </View>

        <Text style={styles.label}>CARD CONDITION</Text>
        <View style={styles.segRow}>
          {(['all', 'raw', 'graded'] as const).map((c) => (
            <Pressable
              key={c}
              onPress={() => setFilter('condition', c)}
              style={[styles.seg, filters.condition === c && styles.segActive]}>
              <Text style={[styles.segText, filters.condition === c && styles.segTextActive]}>
                {c === 'all' ? 'Any' : c === 'raw' ? 'Raw' : 'Graded'}
              </Text>
            </Pressable>
          ))}
        </View>

        <Text style={styles.label}>SPORT</Text>
        <View style={styles.sportRow}>
          {SPORTS.map((s) => (
            <Pressable
              key={s}
              onPress={() => toggleSport(s)}
              style={[styles.sportChip, filters.sports.includes(s) && styles.sportChipActive]}>
              <Text style={[styles.sportText, filters.sports.includes(s) && styles.sportTextActive]}>{s}</Text>
            </Pressable>
          ))}
        </View>

        <Text style={styles.label}>MINIMUM MATCH CONFIDENCE</Text>
        <View style={styles.roiRow}>
          {[0, 0.6, 0.7, 0.8, 0.9].map((c) => (
            <Pressable
              key={c}
              onPress={() => setFilter('minConfidence', c)}
              style={[styles.roiChip, filters.minConfidence === c && styles.roiChipActive]}>
              <Text style={[styles.roiText, filters.minConfidence === c && styles.roiTextActive]}>
                {c === 0 ? 'Any' : `${Math.round(c * 100)}%`}
              </Text>
            </Pressable>
          ))}
        </View>

        <View style={styles.switchRow}>
          <View style={styles.flex}>
            <Text style={styles.switchTitle}>Free shipping only</Text>
            <Text style={styles.switchMeta}>Only listings where the seller covers outbound shipping</Text>
          </View>
          <Switch
            value={filters.onlyFreeShipping}
            onValueChange={(v) => setFilter('onlyFreeShipping', v)}
            trackColor={{ true: colors.accent, false: colors.borderStrong }}
            thumbColor={colors.bg}
          />
        </View>
      </ScrollView>

      <View style={styles.footer}>
        <Pressable style={styles.resetBtn} onPress={resetFilters}>
          <Text style={styles.resetText}>Reset</Text>
        </Pressable>
        <Pressable style={styles.applyBtn} onPress={() => router.back()}>
          <Text style={styles.applyText}>Show results</Text>
        </Pressable>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg },
  flex: { flex: 1 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: spacing.lg,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  title: { ...typography.h1, color: colors.text, fontSize: 22 },
  close: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  body: { padding: spacing.lg, gap: spacing.sm },
  label: { ...typography.tiny, color: colors.textFaint, marginTop: spacing.lg },
  roiRow: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  roiChip: {
    paddingHorizontal: spacing.md,
    paddingVertical: 7,
    borderRadius: radius.pill,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  roiChipActive: { backgroundColor: colors.accent, borderColor: colors.accent },
  roiText: { ...typography.small, color: colors.textMuted },
  roiTextActive: { color: '#052013' },
  priceRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  priceBox: {
    flex: 1,
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: spacing.md,
    height: 46,
    justifyContent: 'center',
  },
  priceInput: { color: colors.text, fontSize: 15, fontWeight: '600' },
  dash: { color: colors.textFaint },
  segRow: { flexDirection: 'row', gap: spacing.sm },
  seg: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: radius.md,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
  },
  segActive: { backgroundColor: colors.accent, borderColor: colors.accent },
  segText: { ...typography.small, color: colors.textMuted },
  segTextActive: { color: '#052013' },
  sportRow: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  sportChip: {
    paddingHorizontal: spacing.md,
    paddingVertical: 7,
    borderRadius: radius.pill,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  sportChipActive: { backgroundColor: colors.blue, borderColor: colors.blue },
  sportText: { ...typography.small, color: colors.textMuted },
  sportTextActive: { color: '#04122A' },
  switchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    marginTop: spacing.xl,
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
  },
  switchTitle: { ...typography.body, color: colors.text },
  switchMeta: { ...typography.small, color: colors.textMuted, fontSize: 10.5, marginTop: 2 },
  footer: {
    flexDirection: 'row',
    gap: spacing.md,
    padding: spacing.lg,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  resetBtn: {
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.md,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.borderStrong,
  },
  resetText: { ...typography.body, color: colors.textMuted },
  applyBtn: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: spacing.md,
    borderRadius: radius.pill,
    backgroundColor: colors.accent,
  },
  applyText: { color: '#052013', fontWeight: '800', fontSize: 15 },
});
