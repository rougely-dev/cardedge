import React, { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { Stack, useRouter } from 'expo-router';
import { Check, ChevronLeft, CircleAlert, KeyRound, Loader, Zap } from 'lucide-react-native';
import { apiUrl } from '@/src/lib/apiOrigin';
import { colors, radius, spacing, typography } from '@/src/constants/theme';

interface ConnectorState {
  ebay: boolean;
  etsy: boolean;
  proxy: boolean;
  localScanner?: boolean;
  localListings?: number;
}

interface TestResult {
  ok: boolean;
  message: string;
  sampleCount: number;
}

const STATUS_LABELS: Record<'ebay' | 'etsy' | 'proxy', string> = {
  ebay: 'eBay — live eBay listings',
  etsy: 'Etsy — live Etsy listings',
  proxy: 'Proxy — Mercari, Depop, Poshmark, Vinted, OfferUp, Whatnot',
};

interface Field {
  /** Env var name this input maps to. */
  envName: string;
  label: string;
  placeholder: string;
  hint: string;
}

const FIELDS: Field[] = [
  {
    envName: 'EBAY_CLIENT_ID',
    label: 'eBay Client ID',
    placeholder: 'eBay Client ID',
    hint: 'developer.ebay.com → Production Keys. Needs a matching Client Secret below.',
  },
  {
    envName: 'EBAY_CLIENT_SECRET',
    label: 'eBay Client Secret',
    placeholder: 'eBay Client Secret',
    hint: 'developer.ebay.com → Production Keys. Both eBay fields are required to enable live eBay data.',
  },
  {
    envName: 'ETSY_API_KEY',
    label: 'Etsy API key',
    placeholder: 'keystring:shared_secret',
    hint: 'developers.etsy.com → Your Apps → your app → Keys. Etsy wants both values joined by a colon, e.g. 1aa2bb33c44d55eeeeee6fff:a1b2c3d4e5. You only need the key here — no OAuth token needed for public search.',
  },
  {
    envName: 'SCRAPINGBEE_API_KEY',
    label: 'ScrapingBee API key',
    placeholder: 'SCRAPINGBEE_API_KEY',
    hint: 'scrapingbee.com → free trial credits. Required for Mercari, Depop, Poshmark, Vinted, OfferUp, Whatnot and Facebook Groups — they block cloud servers.',
  },
  {
    envName: 'NOVADA_API_KEY',
    label: 'NOVADA API key',
    placeholder: 'NOVADA_API_KEY',
    hint: 'Alternative to ScrapingBee. Add the NOVADA_PROXY_URL below as well to use it.',
  },
  {
    envName: 'NOVADA_PROXY_URL',
    label: 'NOVADA proxy URL',
    placeholder: 'http://user:pass@gate.novada.com:7000',
    hint: 'The residential proxy endpoint from your NOVADA dashboard.',
  },
];

export default function ConnectorsScreen() {
  const router = useRouter();
  const [state, setState] = useState<ConnectorState | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [values, setValues] = useState<Record<string, string>>({});
  const [token, setToken] = useState('');
  const [message, setMessage] = useState<string | null>(null);
  const [testing, setTesting] = useState<string | null>(null);
  const [testResults, setTestResults] = useState<Record<string, TestResult>>({});

  const load = useCallback(async () => {
    try {
      const res = await fetch(apiUrl('/api/connectors'));
      if (!res.ok) throw new Error(String(res.status));
      const data = await res.json();
      setState(data.connectors);
    } catch {
      setState(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const anyValue = Object.values(values).some((v) => v.trim().length > 0);

  const authHeaders = useCallback((): Record<string, string> => {
    const headers: Record<string, string> = { 'content-type': 'application/json' };
    if (token.trim()) headers.authorization = `Bearer ${token.trim()}`;
    return headers;
  }, [token]);

  const save = async () => {
    setSaving(true);
    setMessage(null);
    try {
      const res = await fetch(apiUrl('/api/connectors'), {
        method: 'POST',
        headers: authHeaders(),
        body: JSON.stringify(values),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? 'Save failed');
      setMessage(
        data.synced?.length
          ? 'Saved and mirrored into the server environment — these survive a redeploy.'
          : 'Saved. The server will use these on the next scan. They are lost on the next redeploy unless the server also has RENDER_API_KEY set.',
      );
      setValues({});
      await load();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Save failed');
    } finally {
      setSaving(false);
    }
  };

  const test = async (marketplace: 'ebay' | 'etsy') => {
    setTesting(marketplace);
    setTestResults((r) => {
      const next = { ...r };
      delete next[marketplace];
      return next;
    });
    try {
      const res = await fetch(apiUrl('/api/connectors/test'), {
        method: 'POST',
        headers: authHeaders(),
        body: JSON.stringify({ marketplace }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? 'Test failed');
      setTestResults((r) => ({ ...r, [marketplace]: data }));
    } catch (error) {
      setTestResults((r) => ({
        ...r,
        [marketplace]: {
          ok: false,
          message: error instanceof Error ? error.message : 'Test failed',
          sampleCount: 0,
        },
      }));
    } finally {
      setTesting(null);
    }
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.body}>
      <Stack.Screen options={{ title: 'Live data', headerShown: false }} />

      <Pressable style={styles.backBtn} onPress={() => (router.canGoBack() ? router.back() : router.replace('/sources'))}>
        <ChevronLeft size={18} color={colors.text} />
      </Pressable>

      <Text style={styles.title}>Live data connectors</Text>
      <Text style={styles.sub}>
        Card Edge only shows real marketplace listings for sources that have a working connector. Add the keys
        below and the matching sources switch from SAMPLE to LIVE automatically.
      </Text>

      {loading ? (
        <View style={styles.loadingRow}>
          <ActivityIndicator size="small" color={colors.accent} />
          <Text style={styles.loadingText}>Checking connector status…</Text>
        </View>
      ) : state === null ? (
        <View style={styles.warn}>
          <CircleAlert size={15} color={colors.amber} />
          <Text style={styles.warnText}>
            Could not reach the server API. This screen only works on the deployed app, not in the local dev
            client.
          </Text>
        </View>
      ) : (
        <View style={styles.statusList}>
          {(['ebay', 'etsy', 'proxy'] as const).map((key) => (
            <View key={key} style={styles.statusRow}>
              <View style={[styles.dot, { backgroundColor: state[key] ? colors.green : colors.textFaint }]} />
              <Text style={styles.statusLabel}>{STATUS_LABELS[key]}</Text>
              <Text style={[styles.statusValue, { color: state[key] ? colors.green : colors.textFaint }]}>
                {state[key] ? 'CONNECTED' : 'NOT SET'}
              </Text>
            </View>
          ))}
          {(['ebay', 'etsy'] as const).map((key) => {
            const result = testResults[key];
            return (
              <View key={key} style={styles.testBlock}>
                <View style={styles.testRow}>
                  <Pressable
                    style={styles.testBtn}
                    onPress={() => test(key)}
                    disabled={testing === key}>
                    {testing === key ? (
                      <Loader size={13} color={colors.accent} />
                    ) : (
                      <Zap size={13} color={colors.accent} />
                    )}
                    <Text style={styles.testBtnText}>
                      {testing === key ? 'Testing…' : `Test ${key === 'ebay' ? 'eBay' : 'Etsy'} connection`}
                    </Text>
                  </Pressable>
                </View>
                {result ? (
                  <Text style={[styles.testResult, { color: result.ok ? colors.green : colors.amber }]}>
                    {result.message}
                  </Text>
                ) : null}
              </View>
            );
          })}

          <View style={styles.statusRow}>
            <View
              style={[
                styles.dot,
                { backgroundColor: state.localScanner ? colors.green : colors.textFaint },
              ]}
            />
            <Text style={styles.statusLabel}>Local scanner — Mercari, Depop, Poshmark, Vinted, OfferUp</Text>
            <Text style={[styles.statusValue, { color: state.localScanner ? colors.green : colors.textFaint }]}>
              {state.localScanner ? `${state.localListings ?? 0} LIVE` : 'OFF'}
            </Text>
          </View>
        </View>
      )}

      <View style={styles.localCard}>
        <Text style={styles.localTitle}>Free &amp; unlimited: scan peer-to-peer from this phone</Text>
        <Text style={styles.localText}>
          Mercari, Depop, Poshmark, Vinted, OfferUp and Whatnot block cloud servers (403), but they allow your
          home connection. Card Edge opens each marketplace inside the app on this device and scores the real
          listings it sees — no API key, no proxy, no credits, no limits. Just run a scan on your phone.
        </Text>
        <Text style={styles.localNote}>
          Permanent link to this app: https://card-edge.onrender.com/open — it never changes, so you can open
          it from any phone whenever you want a scan.
        </Text>
      </View>

      <View style={styles.localCard}>
        <Text style={styles.localTitle}>Alternative: run the scanner on your own computer</Text>
        <Text style={styles.localText}>
          If you prefer a desktop browser, run the bundled scanner locally. It pushes real listings straight
          into this app through the ingest endpoint.
        </Text>
        <View style={styles.stepRow}>
          <Text style={styles.stepNum}>1</Text>
          <Text style={styles.stepText}>Download the scanner: /local-scanner.mjs</Text>
        </View>
        <View style={styles.stepRow}>
          <Text style={styles.stepNum}>2</Text>
          <Text style={styles.stepText}>In that folder run: npm install puppeteer</Text>
        </View>
        <View style={styles.stepRow}>
          <Text style={styles.stepNum}>3</Text>
          <Text style={styles.stepText}>
            Then run: node local-scanner.mjs --token YOUR_INGEST_TOKEN
          </Text>
        </View>
        <Text style={styles.localNote}>
          The ingest token is the same value you set as INGEST_TOKEN in Render. Run it whenever you want a
          fresh scan — the app shows those listings as LIVE. Without that token the server refuses pushed
          listings, so nobody else can put invented rows into your feed.
        </Text>
      </View>

<View style={styles.form}>
          <View style={styles.field}>
            <Text style={styles.fieldLabel}>Admin token</Text>
            <Text style={styles.fieldEnv}>CONNECTOR_TOKEN</Text>
            <Text style={styles.fieldHint}>
              Only needed if you set CONNECTOR_TOKEN on the server. Leave blank otherwise.
            </Text>
            <View style={styles.inputWrap}>
              <KeyRound size={14} color={colors.textFaint} />
              <TextInput
                value={token}
                onChangeText={setToken}
                placeholder="Connector token"
                placeholderTextColor={colors.textFaint}
                secureTextEntry
                autoCapitalize="none"
                autoCorrect={false}
                style={styles.input}
              />
            </View>
          </View>

          {FIELDS.map((field) => (
            <View key={field.envName} style={styles.field}>
              <Text style={styles.fieldLabel}>{field.label}</Text>
              <Text style={styles.fieldEnv}>{field.envName}</Text>
              <Text style={styles.fieldHint}>{field.hint}</Text>
              <View style={styles.inputWrap}>
                <KeyRound size={14} color={colors.textFaint} />
                <TextInput
                  value={values[field.envName] ?? ''}
                  onChangeText={(v) => setValues((s) => ({ ...s, [field.envName]: v }))}
                  placeholder={field.placeholder}
                  placeholderTextColor={colors.textFaint}
                  secureTextEntry
                  autoCapitalize="none"
                  autoCorrect={false}
                  style={styles.input}
                />
              </View>
            </View>
          ))}


        <Pressable
          style={[styles.saveBtn, (!anyValue || saving) && styles.saveBtnDisabled]}
          onPress={save}
          disabled={!anyValue || saving}>
          {saving ? (
            <Loader size={16} color={colors.bg} />
          ) : (
            <Check size={16} color={colors.bg} />
          )}
          <Text style={styles.saveText}>{saving ? 'Saving…' : 'Save and activate'}</Text>
        </Pressable>

        {message ? <Text style={styles.message}>{message}</Text> : null}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg },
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
  title: { ...typography.h1, color: colors.text },
  sub: { ...typography.small, color: colors.textMuted, marginTop: 6, lineHeight: 18 },
  loadingRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: spacing.lg },
  loadingText: { ...typography.small, color: colors.textMuted },
  warn: {
    flexDirection: 'row',
    gap: spacing.sm,
    backgroundColor: '#3A2E12',
    borderColor: '#5A4A1E',
    borderWidth: 1,
    borderRadius: radius.md,
    padding: spacing.md,
    marginTop: spacing.lg,
  },
  warnText: { ...typography.small, color: colors.amber, flex: 1, lineHeight: 16 },
  statusList: {
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
    marginTop: spacing.lg,
    gap: spacing.sm,
  },
  statusRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  testBlock: { gap: 6, marginTop: 4 },
  testRow: { flexDirection: 'row', gap: spacing.sm },
  testBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    borderWidth: 1,
    borderColor: colors.accentBorder,
    borderRadius: radius.pill,
    paddingVertical: 6,
    paddingHorizontal: spacing.md,
  },
  testBtnText: { ...typography.tiny, color: colors.accent, fontWeight: '700' },
  testResult: { ...typography.tiny, lineHeight: 15 },
  dot: { width: 8, height: 8, borderRadius: 4 },
  statusLabel: { ...typography.body, color: colors.text, flex: 1 },
  statusValue: { ...typography.tiny, fontWeight: '800' },
  localCard: {
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.accentBorder,
    padding: spacing.md,
    marginTop: spacing.lg,
    gap: 8,
  },
  localTitle: { ...typography.h3, color: colors.accent, fontSize: 14 },
  localText: { ...typography.small, color: colors.textMuted, fontSize: 11.5, lineHeight: 17 },
  localNote: { ...typography.small, color: colors.textFaint, fontSize: 10.5, lineHeight: 15, marginTop: 4 },
  stepRow: { flexDirection: 'row', alignItems: 'flex-start', gap: spacing.sm },
  stepNum: {
    ...typography.tiny,
    color: colors.bg,
    backgroundColor: colors.accent,
    width: 16,
    height: 16,
    borderRadius: 8,
    textAlign: 'center',
    lineHeight: 16,
    fontWeight: '800',
    overflow: 'hidden',
  },
  stepText: { ...typography.small, color: colors.text, fontSize: 11.5, flex: 1, lineHeight: 17 },
  form: { marginTop: spacing.xl, gap: spacing.lg },
  field: {
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
    gap: 6,
  },
  fieldLabel: { ...typography.h3, color: colors.text, fontSize: 14 },
  fieldEnv: { ...typography.small, color: colors.accent, fontSize: 11 },
  fieldHint: { ...typography.small, color: colors.textMuted, fontSize: 11, lineHeight: 15 },
  inputWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    backgroundColor: colors.surfaceAlt,
    borderRadius: radius.sm,
    paddingHorizontal: spacing.md,
    marginTop: 4,
  },
  input: {
    flex: 1,
    color: colors.text,
    paddingVertical: 10,
    fontSize: 13,
  },
  saveBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    backgroundColor: colors.accent,
    borderRadius: radius.pill,
    paddingVertical: spacing.lg,
  },
  saveBtnDisabled: { opacity: 0.4 },
  saveText: { color: '#052013', fontWeight: '800', fontSize: 15 },
  message: { ...typography.small, color: colors.textMuted, textAlign: 'center' },
});
