import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { ArrowRight, Check, Radar, Sparkles, Target } from 'lucide-react-native';
import { colors, radius, spacing, typography } from '@/src/constants/theme';
import { MARKETPLACES } from '@/src/constants/marketplaces';
import { useAppStore } from '@/src/store/useAppStore';
import { MarketplaceId } from '@/src/types';

const STEPS = [
  { key: 'welcome', title: 'Find the deals hobby sites miss', icon: Radar },
  { key: 'sources', title: 'Choose your marketplaces', icon: Sparkles },
  { key: 'targets', title: 'Set your ROI targets', icon: Target },
];

export default function OnboardingScreen() {
  const router = useRouter();
  const completeOnboarding = useAppStore((s) => s.completeOnboarding);
  const runScan = useAppStore((s) => s.runScan);
  const toggleMarketplace = useAppStore((s) => s.toggleMarketplace);
  const enabled = useAppStore((s) => s.enabled);
  const setFilter = useAppStore((s) => s.setFilter);
  const filters = useAppStore((s) => s.filters);

  const [step, setStep] = useState(0);

  const finish = async () => {
    completeOnboarding();
    router.replace('/');
    // Kick off the first live scan so the feed is populated on arrival.
    setTimeout(() => runScan(), 300);
  };

  return (
    <View style={styles.container}>
      <View style={styles.progress}>
        {STEPS.map((s, i) => (
          <View
            key={s.key}
            style={[styles.progressBar, i <= step && { backgroundColor: colors.green }]}
          />
        ))}
      </View>

      <ScrollView contentContainerStyle={styles.body}>
        {step === 0 ? (
          <View>
            <View style={styles.logo}>
              <Radar size={30} color={colors.bg} />
            </View>
            <Text style={styles.title}>CardEdge</Text>
            <Text style={styles.subtitle}>
              We scan every listing across the places people actually sell cards — Mercari, Depop, Facebook
              Marketplace, OfferUp, Poshmark, eBay, Whatnot, Craigslist, Vinted and more — then match each one to
              recent sold comps to find the biggest mispriced deals.
            </Text>
            <View style={styles.bullets}>
              {[
                '18 marketplaces scanned in parallel',
                'AI vision + text matching to identify the exact card',
                'ROI ranked after platform fees and shipping',
              ].map((b) => (
                <View key={b} style={styles.bullet}>
                  <Check size={14} color={colors.green} />
                  <Text style={styles.bulletText}>{b}</Text>
                </View>
              ))}
            </View>
          </View>
        ) : null}

        {step === 1 ? (
          <View>
            <Text style={styles.title}>Your marketplaces</Text>
            <Text style={styles.subtitle}>
              Turn any source on or off. Peer-to-peer apps are where casual sellers underprice cards most often.
            </Text>
            <View style={styles.sourceList}>
              {MARKETPLACES.map((m) => {
                const on = enabled.includes(m.id);
                return (
                  <Pressable
                    key={m.id}
                    style={[styles.sourceRow, on && styles.sourceRowOn]}
                    onPress={() => toggleMarketplace(m.id as MarketplaceId)}>
                    <View style={[styles.check, on && styles.checkOn]}>
                      {on ? <Check size={13} color={colors.bg} /> : null}
                    </View>
                    <Text style={[styles.sourceName, !on && styles.sourceNameOff]}>{m.name}</Text>
                    <Text style={styles.sourceMeta}>
                      {m.hobbyPlatform ? 'hobby' : 'P2P'} · {(m.feeRate * 100).toFixed(1)}% fee
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          </View>
        ) : null}

        {step === 2 ? (
          <View>
            <Text style={styles.title}>ROI targets</Text>
            <Text style={styles.subtitle}>
              We'll only surface listings that clear your floor. You can change this any time.
            </Text>
            <Text style={styles.label}>MINIMUM ROI</Text>
            <View style={styles.roiRow}>
              {[0, 25, 50, 75, 100, 150, 200].map((r) => (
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

            <Text style={styles.label}>MAX BUY PRICE</Text>
            <View style={styles.roiRow}>
              {[250, 500, 1000, 2500, 5000].map((p) => (
                <Pressable
                  key={p}
                  onPress={() => setFilter('maxPrice', p)}
                  style={[styles.roiChip, filters.maxPrice === p && styles.roiChipActive]}>
                  <Text style={[styles.roiText, filters.maxPrice === p && styles.roiTextActive]}>${p}</Text>
                </Pressable>
              ))}
            </View>
          </View>
        ) : null}
      </ScrollView>

      <View style={styles.footer}>
        <Pressable
          style={styles.nextBtn}
          onPress={() => (step === STEPS.length - 1 ? finish() : setStep((s) => s + 1))}>
          <Text style={styles.nextText}>{step === STEPS.length - 1 ? 'Start scanning' : 'Continue'}</Text>
          <ArrowRight size={18} color={colors.bg} />
        </Pressable>
        {step > 0 ? (
          <Pressable style={styles.backBtn} onPress={() => setStep((s) => Math.max(0, s - 1))}>
            <Text style={styles.backText}>Back</Text>
          </Pressable>
        ) : (
          <Pressable style={styles.backBtn} onPress={finish}>
            <Text style={styles.backText}>Skip for now</Text>
          </Pressable>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg },
  progress: { flexDirection: 'row', gap: 6, padding: spacing.lg },
  progressBar: { flex: 1, height: 4, borderRadius: 2, backgroundColor: colors.surfaceAlt },
  body: { padding: spacing.lg, paddingBottom: spacing.xl, flexGrow: 1 },
  logo: {
    width: 64,
    height: 64,
    borderRadius: radius.lg,
    backgroundColor: colors.green,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.lg,
  },
  title: { ...typography.h1, color: colors.text, fontSize: 28 },
  subtitle: { ...typography.body, color: colors.textMuted, marginTop: spacing.md, lineHeight: 21 },
  bullets: { marginTop: spacing.xl, gap: spacing.md },
  bullet: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  bulletText: { ...typography.body, color: colors.text },
  sourceList: { marginTop: spacing.lg, gap: spacing.sm },
  sourceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
  },
  sourceRowOn: { borderColor: colors.greenBorder, backgroundColor: colors.surfaceAlt },
  check: {
    width: 22,
    height: 22,
    borderRadius: 6,
    borderWidth: 1.5,
    borderColor: colors.borderStrong,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkOn: { backgroundColor: colors.green, borderColor: colors.green },
  sourceName: { ...typography.body, color: colors.text, flex: 1 },
  sourceNameOff: { color: colors.textFaint },
  sourceMeta: { ...typography.small, color: colors.textFaint, fontSize: 10.5 },
  label: { ...typography.tiny, color: colors.textFaint, marginTop: spacing.xl, marginBottom: spacing.sm },
  roiRow: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  roiChip: {
    paddingHorizontal: spacing.md,
    paddingVertical: 8,
    borderRadius: radius.pill,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  roiChipActive: { backgroundColor: colors.green, borderColor: colors.green },
  roiText: { ...typography.small, color: colors.textMuted },
  roiTextActive: { color: '#052013' },
  footer: { padding: spacing.lg, gap: spacing.sm },
  nextBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    backgroundColor: colors.green,
    borderRadius: radius.pill,
    paddingVertical: spacing.lg,
  },
  nextText: { color: '#052013', fontWeight: '800', fontSize: 15 },
  backBtn: { alignItems: 'center', paddingVertical: spacing.sm },
  backText: { ...typography.small, color: colors.textMuted },
});
