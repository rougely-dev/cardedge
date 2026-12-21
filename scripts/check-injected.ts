import { INJECTED_SCAN_SCRIPT } from '../src/lib/adapters/device/injectedScript';

console.log('script length', INJECTED_SCAN_SCRIPT.length);
try {
  // eslint-disable-next-line no-new-func
  new Function(INJECTED_SCAN_SCRIPT);
  console.log('syntax OK');
} catch (e) {
  console.log('syntax ERROR', e instanceof Error ? e.message : String(e));
}
