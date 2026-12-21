#!/usr/bin/env node
/**
 * Bundles the TypeScript server entry point into plain ESM so Render can run
 * it with a plain `node` runtime (no TS toolchain required on the server).
 */
import { build } from 'esbuild';
import { mkdir } from 'node:fs/promises';

await mkdir(new URL('../server/api/', import.meta.url), { recursive: true });

await build({
  entryPoints: ['src/server/entry.ts'],
  outfile: 'server/api/index.mjs',
  bundle: true,
  platform: 'node',
  format: 'esm',
  target: 'node20',
  tsconfig: 'tsconfig.json',
  logLevel: 'info',
});

console.log('Server API bundle written to server/api/index.mjs');
