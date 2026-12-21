import { Platform } from 'react-native';
import { DeviceTarget, DeviceScanResult } from '@/src/lib/adapters/device/types';

export type DeviceRunner = (
  targets: DeviceTarget[],
  onProgress?: (target: DeviceTarget) => void
) => Promise<DeviceScanResult[]>;

let runner: DeviceRunner | null = null;

/** Called by the mounted WebView host so other code can drive on-device scans. */
export function registerDeviceRunner(next: DeviceRunner | null): () => void {
  runner = next;
  return () => {
    if (runner === next) runner = null;
  };
}

export function getDeviceRunner(): DeviceRunner | null {
  return runner;
}

/** On-device scanning needs a real WebView, which the web build does not have. */
export function deviceScanSupported(): boolean {
  return Platform.OS !== 'web';
}

/**
 * Scans the given targets from the device itself. The phone's residential
 * connection is what the peer-to-peer marketplaces accept — the hosted server
 * is rejected with 403 because it lives on a datacenter IP.
 */
export async function runDeviceScan(
  targets: DeviceTarget[],
  onProgress?: (target: DeviceTarget) => void
): Promise<DeviceScanResult[]> {
  const active = runner;
  if (!active) return [];
  return active(targets, onProgress);
}
