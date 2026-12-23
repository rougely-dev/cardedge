#!/usr/bin/env node
/**
 * Builds a permanent, self-hosted Expo Go manifest for the Card Edge app.
 *
 * Expo Go can load an app from any server that answers the Expo manifest
 * protocol. Metro (the usual dev server) is not something we can keep running
 * forever on a free Render plan, so we instead:
 *
 *   1. export a native JS bundle for iOS + Android (`expo export --no-bytecode`,
 *      because Expo Go can only load plain JavaScript, never Hermes bytecode)
 *   2. copy the bundles/assets into the web `dist/` folder so they share one origin
 *   3. write `dist/native-manifest.json` describing both platforms
 *
 * `server/index.mjs` turns that file into a real Expo manifest at request time,
 * which is what makes `exp://card-edge.onrender.com` work forever.
 */
import { execFileSync } from 'node:child_process';
import crypto from 'node:crypto';
import { cp, mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';

const ROOT = resolve(new URL('..', import.meta.url).pathname);
const DIST = join(ROOT, 'dist');
const NATIVE_DIR = join(ROOT, 'dist-native');
const PLATFORMS = ['ios', 'android'];

/**
 * The anonymous scope key must stay the same between builds, otherwise Expo Go
 * treats every deploy as a different project. It is committed to the repo so it
 * survives both rebuilds and fresh deploys.
 */
async function resolveScopeKeyId() {
  const file = join(ROOT, '.cardedge-scope-key');
  try {
    const existing = (await readFile(file, 'utf8')).trim();
    if (existing) return existing;
  } catch {
    // fall through and create one
  }
  const created = crypto.randomUUID();
  await writeFile(file, created);
  return created;
}

function run(command, args, options = {}) {
  console.log(`> ${command} ${args.join(' ')}`);
  return execFileSync(command, args, {
    cwd: ROOT,
    stdio: 'inherit',
    env: { ...process.env, CI: '1', EXPO_NO_TELEMETRY: '1' },
    ...options,
  });
}

async function copyMissing(from, to) {
  await mkdir(to, { recursive: true });
  await cp(from, to, { recursive: true, force: true });
}

async function readJson(path) {
  return JSON.parse(await readFile(path, 'utf8'));
}

async function main() {
  await rm(NATIVE_DIR, { recursive: true, force: true });

  run('npx', [
    'expo',
    'export',
    '--platform',
    'ios',
    '--platform',
    'android',
    '--output-dir',
    'dist-native',
    '--dump-assetmap',
    // Expo Go runs plain JavaScript only: it refuses to load a precompiled
    // Hermes bytecode bundle (error EXPERIENCE_HERMES_BUNDLE_NOT_SUPPORTED).
    '--no-bytecode',
  ]);

  const metadata = await readJson(join(NATIVE_DIR, 'metadata.json'));
  const assetMap = await readJson(join(NATIVE_DIR, 'assetmap.json'));

  // Share one origin with the web build so the manifest can point at relative paths.
  await copyMissing(join(NATIVE_DIR, 'assets'), join(DIST, 'assets'));
  await copyMissing(join(NATIVE_DIR, '_expo'), join(DIST, '_expo'));

  // The web build already published its own hashed asset files under
  // `dist/assets/assets/images` and `dist/assets/node_modules`. Those must be
  // kept: the web bundle requests exactly those names, and deleting them made
  // every image 404 into the SPA fallback (which returns HTML, so the browser
  // silently rendered nothing). The native assets are published next to them
  // under their unhashed source names, which is what Expo Go resolves.

  // Icon / splash images are referenced from the app config (not the bundle),
  // so publish them at the paths Expo Go resolves them from.
  await copyMissing(join(ROOT, 'assets', 'images'), join(DIST, 'assets', 'images'));
  // Expo Go resolves the app icon from the bundle-relative asset path
  // (`/assets/assets/images/...`), so publish them there as well.
  await copyMissing(join(ROOT, 'assets', 'images'), join(DIST, 'assets', 'assets', 'images'));
  for (const entry of Object.values(assetMap)) {
    const location = String(entry.httpServerLocation ?? '').replace(/^\//, '');
    if (!location || !Array.isArray(entry.files)) continue;
    const scales = entry.scales ?? [1];
    for (const [index, file] of entry.files.entries()) {
      const scale = scales[index] ?? scales[0] ?? 1;
      const suffix = scale === 1 ? '' : `@${scale}x`;
      const ext = entry.type ? `.${entry.type}` : '';
      const destination = join(DIST, location, `${entry.name}${suffix}${ext}`);
      await mkdir(join(destination, '..'), { recursive: true });
      try {
        await cp(file, destination, { force: true });
      } catch {
        // asset source file missing - skip it
      }
    }
  }

  const config = JSON.parse(
    execFileSync('npx', ['expo', 'config', '--type', 'public', '--json'], {
      cwd: ROOT,
      encoding: 'utf8',
      env: { ...process.env, CI: '1', EXPO_NO_TELEMETRY: '1' },
    })
  );

  const introspected = JSON.parse(
    execFileSync('npx', ['expo', 'config', '--type', 'introspect', '--json'], {
      cwd: ROOT,
      encoding: 'utf8',
      env: { ...process.env, CI: '1', EXPO_NO_TELEMETRY: '1' },
    })
  );

  const expoVersion = JSON.parse(
    await readFile(join(ROOT, 'node_modules', 'expo', 'package.json'), 'utf8')
  ).version;
  const sdkVersion = config.sdkVersion ?? expoVersion;
  const runtimeVersion =
    process.env.EXPO_GO_RUNTIME_VERSION ?? `exposdk:${sdkVersion}`;

  const platforms = {};
  for (const platform of PLATFORMS) {
    const info = metadata.fileMetadata?.[platform];
    if (!info?.bundle) {
      throw new Error(`Missing exported bundle for platform ${platform}`);
    }
    platforms[platform] = {
      bundle: info.bundle,
      assets: (info.assets ?? []).map((asset) => ({
        path: asset.path,
        ext: asset.ext ?? '',
      })),
    };
  }

  const scopeKeyId = await resolveScopeKeyId();

  const manifest = {
    id: crypto.randomUUID(),
    createdAt: new Date().toISOString(),
    runtimeVersion,
    // The anonymous scope key is stable for a project, exactly like Metro's.
    scopeKey: `@anonymous/cardedge-${scopeKeyId}`,
    // Expo Go refuses to open a dev-server manifest unless this matches the
    // account it is signed in to.
    expoGoUsername: process.env.EXPO_GO_USERNAME ?? 'stjerome',
    mainModuleName: 'node_modules/expo-router/entry',
    projectRoot: '/app',
    expoClient: config,
    expoClientInternal: introspected._internal,
    platforms,
  };

  await mkdir(DIST, { recursive: true });
  await writeFile(join(DIST, 'native-manifest.json'), JSON.stringify(manifest, null, 2));

  console.log(`\nNative manifest ready (${runtimeVersion}):`);
  for (const platform of PLATFORMS) {
    console.log(`  ${platform}: ${platforms[platform].bundle}`);
  }
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
