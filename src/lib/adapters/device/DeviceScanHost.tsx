import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Platform, StyleSheet, View } from 'react-native';
import { WebView } from 'react-native-webview';
import { INJECTED_SCAN_SCRIPT } from '@/src/lib/adapters/device/injectedScript';
import { registerDeviceRunner } from '@/src/lib/adapters/device/registry';
import { DeviceItem, DeviceScanResult, DeviceTarget } from '@/src/lib/adapters/device/types';

/** A normal mobile browser identity — the marketplaces serve their phone layout to it. */
const USER_AGENT = Platform.select({
  ios: 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1',
  android:
    'Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/125.0.0.0 Mobile Safari/537.36',
  default:
    'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1',
});

/** How long a single marketplace page is given to deliver its listings. */
const PAGE_BUDGET_MS = 15000;
/** Extra settle time after the page reports load, so late XHRs are captured. */
const SETTLE_MS = 8000;
/** Number of marketplace pages opened at the same time. */
const CONCURRENCY = 3;

interface Job {
  id: number;
  target: DeviceTarget;
}

interface Collected {
  items: DeviceItem[];
  seen: Set<string>;
}

interface Pending {
  resolve: (result: DeviceScanResult) => void;
  startedAt: number;
  target: DeviceTarget;
}

/**
 * Headless browser that runs inside the app.
 *
 * The peer-to-peer marketplaces (Mercari, Depop, Poshmark, Vinted, OfferUp,
 * Whatnot) reject requests coming from datacenter IPs with a 403 — that is why
 * the hosted server cannot reach them. They do allow a normal phone on a home
 * connection, so the app loads each search page in a WebView on the device,
 * intercepts the marketplace's own JSON calls and reads the rendered cards.
 */
export default function DeviceScanHost() {
  const [jobs, setJobs] = useState<Job[]>([]);
  const jobIdRef = useRef(0);
  const collectedRef = useRef<Map<number, Collected>>(new Map());
  const pendingRef = useRef<Map<number, Pending>>(new Map());
  const timersRef = useRef<Map<number, ReturnType<typeof setTimeout>[]>>(new Map());

  const clearTimers = useCallback((jobId: number) => {
    const timers = timersRef.current.get(jobId) ?? [];
    timers.forEach((timer) => clearTimeout(timer));
    timersRef.current.delete(jobId);
  }, []);

  const addTimer = useCallback((jobId: number, timer: ReturnType<typeof setTimeout>) => {
    const timers = timersRef.current.get(jobId) ?? [];
    timers.push(timer);
    timersRef.current.set(jobId, timers);
  }, []);

  const finishJob = useCallback(
    (jobId: number, status?: number) => {
      const pending = pendingRef.current.get(jobId);
      if (!pending) return;
      const collected = collectedRef.current.get(jobId);
      pendingRef.current.delete(jobId);
      collectedRef.current.delete(jobId);
      clearTimers(jobId);
      setJobs((current) => current.filter((job) => job.id !== jobId));

      const items = collected?.items ?? [];
      pending.resolve({
        items,
        report: {
          marketplace: pending.target.id,
          found: items.length,
          durationMs: Date.now() - pending.startedAt,
          status,
          pageUrl: pending.target.url,
          error: items.length ? undefined : 'No listings visible from this marketplace',
        },
      });
    },
    [clearTimers]
  );

  const onMessage = useCallback(
    (jobId: number) => (event: { nativeEvent: { data: string } }) => {
      const collected = collectedRef.current.get(jobId);
      if (!collected) return;
      let payload: { type?: string; items?: DeviceItem[] };
      try {
        payload = JSON.parse(event.nativeEvent.data);
      } catch {
        return;
      }
      if (payload?.type !== 'cardedge' || !Array.isArray(payload.items)) return;

      for (const item of payload.items) {
        const title = (item?.title ?? '').trim();
        const price = Number(item?.price);
        if (!title || !Number.isFinite(price) || price <= 0) continue;
        const key = `${item.url ?? ''}|${title}|${price}`;
        if (collected.seen.has(key)) continue;
        collected.seen.add(key);
        collected.items.push({
          title,
          price,
          url: item.url,
          seller: item.seller,
          linkKind: item.linkKind,
        });
      }
    },
    []
  );

  useEffect(() => {
    const unregister = registerDeviceRunner(async (targets: DeviceTarget[], onProgress) => {
      const results: DeviceScanResult[] = [];

      for (let i = 0; i < targets.length; i += CONCURRENCY) {
        const batch = targets.slice(i, i + CONCURRENCY);
        const batchResults = await Promise.all(
          batch.map(
            (target) =>
              new Promise<DeviceScanResult>((resolve) => {
                const jobId = jobIdRef.current + 1;
                jobIdRef.current = jobId;
                onProgress?.(target);

                pendingRef.current.set(jobId, { resolve, startedAt: Date.now(), target });
                collectedRef.current.set(jobId, { items: [], seen: new Set<string>() });
                setJobs((current) => [...current, { id: jobId, target }]);

                const budget = setTimeout(() => finishJob(jobId), PAGE_BUDGET_MS);
                addTimer(jobId, budget);
              })
          )
        );
        results.push(...batchResults);
      }

      return results;
    });

    return unregister;
  }, [finishJob, addTimer]);

  useEffect(
    () => () => {
      timersRef.current.forEach((timers) => timers.forEach((timer) => clearTimeout(timer)));
      timersRef.current.clear();
    },
    []
  );

  return (
    <View style={styles.host} pointerEvents="none">
      {jobs.map((job) => (
        <WebView
          key={job.id}
          source={{ uri: job.target.url }}
          onMessage={onMessage(job.id)}
          onLoadEnd={() => {
            const settle = setTimeout(() => finishJob(job.id, 200), SETTLE_MS);
            addTimer(job.id, settle);
          }}
          onError={() => finishJob(job.id)}
          injectedJavaScriptBeforeContentLoaded={INJECTED_SCAN_SCRIPT}
          javaScriptEnabled
          domStorageEnabled
          originWhitelist={['*']}
          setSupportMultipleWindows={false}
          userAgent={USER_AGENT}
          style={styles.web}
        />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  host: {
    position: 'absolute',
    top: 0,
    left: -400,
    width: 375,
    height: 812,
    opacity: 0,
  },
  web: { flex: 1 },
});
