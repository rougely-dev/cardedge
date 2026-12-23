import { readFile } from 'node:fs/promises';
import { randomUUID } from 'node:crypto';
import { extname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(fileURLToPath(new URL('..', import.meta.url)));
const DIST = join(ROOT, 'dist');

let cached = null;

/**
 * Reads the native manifest produced by `scripts/build-native.mjs`.
 * Returns null when the native bundles have not been built yet.
 */
export async function loadNativeManifest() {
  if (cached) return cached;
  try {
    const raw = await readFile(join(DIST, 'native-manifest.json'), 'utf8');
    cached = JSON.parse(raw);
    return cached;
  } catch {
    return null;
  }
}

function requestOrigin(req) {
  const forwardedProto = String(req.headers['x-forwarded-proto'] ?? '').split(',')[0].trim();
  const proto = forwardedProto || (req.socket?.encrypted ? 'https' : 'http');
  return `${proto}://${req.headers.host ?? 'localhost'}`;
}

/**
 * The authority (host[:port]) without a scheme. Metro exposes the dev server
 * this way and Expo Go relies on it to build asset URLs.
 */
function requestAuthority(req) {
  return String(req.headers.host ?? 'localhost');
}

/**
 * True when the request looks like Expo Go asking for a project manifest.
 *
 * Expo Go opens `exps://<host>` links in two steps: first a plain probe of
 * the root URL (no `expo-platform` header, no `Accept`), then the real
 * manifest request. If the probe is answered with the SPA HTML, Expo Go
 * decides the host does not host a project and never asks again, so the app
 * never appears in the Expo Go list. Every root request that does not ask
 * for HTML therefore has to be answered with the manifest.
 */
export function isExpoManifestRequest(req, url) {
  const header = req.headers['expo-platform'] ?? req.headers['exponent-platform'];
  if (header) return true;

  const accept = String(req.headers.accept ?? '').toLowerCase();
  if (accept.includes('multipart/mixed') || accept.includes('application/expo+json')) {
    return true;
  }

  const agent = String(req.headers['user-agent'] ?? '').toLowerCase();
  if (agent.includes('exponent') || agent.includes('expo/')) return true;

  const platform = url.searchParams.get('platform');
  if (platform && ['ios', 'android', 'web'].includes(platform.toLowerCase())) return true;

  // A browser asking for the dashboard is the only client that wants HTML.
  const wantsHtml = accept.includes('text/html');
  const isBrowserNavigation = String(req.headers['sec-fetch-mode'] ?? '').toLowerCase() === 'navigate';
  if (wantsHtml || isBrowserNavigation) return false;

  const path = url.pathname;
  return path === '/' || path === '/manifest' || path === '/index.exp';
}

/**
 * Builds an Expo Updates style manifest for the requested platform.
 */
export function buildExpoManifest(native, platform, origin, authority) {
  const target = native.platforms?.[platform] ?? native.platforms?.ios;
  if (!target) return null;

  const iconUrl = `${origin}/assets/assets/images/icon.png`;
  const projectRoot = native.projectRoot ?? '/app';

  return {
    // Metro issues a fresh UUID per manifest response; the stable project
    // identity lives in `extra.scopeKey`.
    id: randomUUID(),
    createdAt: new Date().toISOString(),
    runtimeVersion: native.runtimeVersion,
    launchAsset: {
      key: 'bundle',
      contentType: 'application/javascript',
      // Metro points at the canonical bundle endpoint with the same query
      // parameters Expo Go sends. Serving the bundle under this exact URL
      // keeps Expo Go on the same code path it uses for a Metro dev server.
      url: `${origin}/node_modules/expo-router/entry.bundle?platform=${platform}&dev=true&hot=false&lazy=true`,
    },
    // Expo's manifest parser reads `key`, `url` and `fileExtension` from every
    // asset entry. The previous custom records only had `path`/`hash`/`type`,
    // which made the whole manifest fail to parse - Expo Go then closed the
    // experience and dropped the user back to the Home Screen. Metro ships an
    // empty list, so we do the same.
    assets: [],
    metadata: {},
    extra: {
      eas: {},
      expoClient: {
        ...native.expoClient,
        _internal: {
          ...native.expoClientInternal,
          projectRoot,
          dynamicConfigPath: {},
          staticConfigPath: `${projectRoot}/app.json`,
          packageJsonPath: `${projectRoot}/package.json`,
        },
        hostUri: authority,
        iconUrl,
      },
      expoGo: {
        debuggerHost: authority,
        // No `username` here: Metro never sends one, and Expo Go compares the
        // manifest username against the account signed in on the phone. A
        // mismatch makes Expo Go reject the project and bounce straight back
        // to the Home Screen.
        developer: {
          tool: 'expo-cli',
          projectRoot,
        },
        packagerOpts: {
          // `dev: true` marks this as a development-server project, which is
          // exactly how Expo Go treats a Metro manifest. With `dev: false`
          // Expo Go switches to the signed production-update path, where an
          // unsigned manifest is rejected.
          dev: true,
        },
        mainModuleName: native.mainModuleName ?? 'node_modules/expo-router/entry',
      },
      scopeKey: native.scopeKey,
    },
  };
}

/**
 * Serializes the manifest as `multipart/mixed`, the format Expo Go expects.
 */
export function serializeMultipartManifest(manifest) {
  const boundary = `----formdata-${Math.random().toString(36).slice(2, 10)}`;
  const body = [
    `--${boundary}\r\n`,
    'Content-Disposition: form-data; name="manifest"; filename="manifest"\r\n',
    'Content-Type: application/json\r\n',
    '\r\n',
    JSON.stringify(manifest),
    `\r\n--${boundary}--\r\n\r\n`,
  ].join('');
  return { contentType: `multipart/mixed; boundary=${boundary}`, body };
}

/**
 * Maps exported asset paths (hashed, extension-less) to their file extension so
 * the server can send a correct content type.
 */
export function nativeAssetExtensions(native) {
  const map = new Map();
  for (const platform of Object.values(native?.platforms ?? {})) {
    for (const asset of platform.assets ?? []) {
      if (asset?.ext) map.set(asset.path, asset.ext);
    }
  }
  return map;
}

export { requestOrigin, requestAuthority };
