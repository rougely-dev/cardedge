import React, { useMemo, useState } from 'react';
import {
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Camera, Search, Sparkles, X } from 'lucide-react-native';
import OpportunityCard from '@/src/components/OpportunityCard';
import { EmptyState } from '@/src/components/ui';
import { BrandLogo } from '@/src/components/Brand';
import { colors, radius, spacing, typography } from '@/src/constants/theme';
import { identifyFromPhoto } from '@/src/lib/aiProvider';
import { useAppStore } from '@/src/store/useAppStore';
import { ScoredListing, Sport } from '@/src/types';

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

export default function SearchScreen() {
  const router = useRouter();
  const results = useAppStore((s) => s.results);
  const enabled = useAppStore((s) => s.enabled);
  const filters = useAppStore((s) => s.filters);
  const setFilter = useAppStore((s) => s.setFilter);
  const watchlist = useAppStore((s) => s.watchlist);
  const toggleWatch = useAppStore((s) => s.toggleWatch);
  const saveSearch = useAppStore((s) => s.saveSearch);
  const [text, setText] = useState(filters.query);
  const [photoResult, setPhotoResult] = useState<{ title: string; confidence: number; id: string } | null>(null);

  const filtered = useMemo(() => {
    const q = text.trim().toLowerCase();
    return results
      .filter((r) => enabled.includes(r.marketplace))
      .filter((r) => {
        if (!q) return true;
        const hay = `${r.identity.player} ${r.identity.set} ${r.identity.year} ${r.identity.cardNumber} ${r.identity.parallel} ${r.title}`.toLowerCase();
        return q.split(/\s+/).every((t) => hay.includes(t));
      })
      .filter((r) => (filters.sports.length ? filters.sports.includes(r.identity.sport) : true))
      .sort((a, b) => b.roiPct - a.roiPct)
      .slice(0, 80);
  }, [results, enabled, text, filters.sports]);

  const toggleSport = (sport: Sport) => {
    const next = filters.sports.includes(sport)
      ? filters.sports.filter((s) => s !== sport)
      : [...filters.sports, sport];
    setFilter('sports', next);
  };

  const onPhotoScan = async () => {
    const hint = text.trim() || '2023 Prizm Victor Wembanyama';
    const match = await identifyFromPhoto('upload://card-photo.jpg', hint);
    setPhotoResult({
      title: `${match.identity.player} ${match.identity.year} ${match.identity.set} #${match.identity.cardNumber}`,
      confidence: match.confidence,
      id: match.cardId,
    });
    setFilter('query', match.identity.player);
    setText(match.identity.player);
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View style={styles.headerRow}>
          <BrandLogo size={28} />
          <Text style={styles.title}>Search</Text>
        </View>
        <Text style={styles.sub}>By player, year, set, card #, parallel — or a photo</Text>

        <View style={styles.searchRow}>
          <View style={styles.searchBox}>
            <Search size={16} color={colors.textMuted} />
            <TextInput
              value={text}
              onChangeText={(v) => {
                setText(v);
                setFilter('query', v);
              }}
              placeholder="e.g. Wembanyama 2023 Prizm 285"
              placeholderTextColor={colors.textFaint}
              style={styles.input}
              returnKeyType="search"
            />
            {text.length ? (
              <Pressable
                onPress={() => {
                  setText('');
                  setFilter('query', '');
                }}>
                <X size={16} color={colors.textFaint} />
              </Pressable>
            ) : null}
          </View>
          <Pressable style={styles.cameraBtn} onPress={onPhotoScan}>
            <Camera size={18} color={colors.bg} />
          </Pressable>
        </View>

        {photoResult ? (
          <View style={styles.photoResult}>
            <Sparkles size={15} color={colors.accent} />
            <View style={styles.flex}>
              <Text style={styles.photoTitle}>{photoResult.title}</Text>
              <Text style={styles.photoMeta}>
                Photo match · {Math.round(photoResult.confidence * 100)}% confidence · results filtered to this card
              </Text>
            </View>
            <Pressable onPress={() => setPhotoResult(null)}>
              <X size={15} color={colors.textFaint} />
            </Pressable>
          </View>
        ) : null}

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

        <View style={styles.actionRow}>
          <Text style={styles.resultCount}>
            {filtered.length} listing{filtered.length === 1 ? '' : 's'} found
          </Text>
          <Pressable
            style={styles.saveBtn}
            onPress={() => saveSearch(text || filters.sports.join(' '))}>
            <Text style={styles.saveText}>Save search</Text>
          </Pressable>
        </View>
      </View>

      <FlatList
        data={filtered}
        keyExtractor={(i) => i.id}
        contentContainerStyle={styles.list}
        keyboardShouldPersistTaps="handled"
        renderItem={({ item }: { item: ScoredListing }) => (
          <OpportunityCard
            listing={item}
            watched={watchlist.includes(item.cardId)}
            onWatch={() => toggleWatch(item.cardId)}
            onPress={() => router.push(`/listing/${item.id}`)}
            onOpen={() => router.push(`/listing/${item.id}`)}
          />
        )}
        ListEmptyComponent={
          <EmptyState
            title="Nothing matched"
            body="Try a broader search — a last name, a year, or a set name works best. Cards we can't identify cleanly stay hidden."
          />
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg },
  flex: { flex: 1 },
  header: { padding: spacing.lg, paddingBottom: spacing.sm, gap: spacing.md },
  headerRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  title: { ...typography.h1, color: colors.text },
  sub: { ...typography.small, color: colors.textMuted, marginTop: 2 },
  searchRow: { flexDirection: 'row', gap: spacing.sm },
  searchBox: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: spacing.md,
    height: 46,
  },
  input: { flex: 1, color: colors.text, fontSize: 14 },
  cameraBtn: {
    width: 46,
    height: 46,
    borderRadius: radius.md,
    backgroundColor: colors.accent,
    alignItems: 'center',
    justifyContent: 'center',
  },
  photoResult: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    backgroundColor: colors.accentSoft,
    borderColor: colors.accentBorder,
    borderWidth: 1,
    borderRadius: radius.md,
    padding: spacing.md,
  },
  photoTitle: { ...typography.small, color: colors.text },
  photoMeta: { ...typography.small, color: colors.textMuted, fontSize: 10.5, marginTop: 2 },
  sportRow: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  sportChip: {
    paddingHorizontal: spacing.md,
    paddingVertical: 6,
    borderRadius: radius.pill,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  sportChipActive: { backgroundColor: colors.blue, borderColor: colors.blue },
  sportText: { ...typography.small, color: colors.textMuted },
  sportTextActive: { color: '#04122A' },
  actionRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  resultCount: { ...typography.small, color: colors.textMuted },
  saveBtn: {
    paddingHorizontal: spacing.md,
    paddingVertical: 6,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.accentBorder,
  },
  saveText: { ...typography.small, color: colors.accent },
  list: { paddingHorizontal: spacing.lg, paddingBottom: spacing.xxl },
});
