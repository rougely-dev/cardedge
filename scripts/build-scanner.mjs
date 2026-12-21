#!/usr/bin/env node
/**
 * Bundles the local scanner into a single standalone file the user can run on
 * their own computer with just `node local-scanner.mjs` — no dependencies, no
 * install step.
 */
import { build } from 'esbuild';
import { mkdir } from 'node:fs/promises';

await mkdir(new URL('../dist/', import.meta.url), { recursive: true });

await build({
  entryPoints: ['scripts/local-scanner.mjs'],
  outfile: 'dist/local-scanner.mjs',
  bundle: true,
  platform: 'node',
  format: 'esm',
  target: 'node18',
  logLevel: 'info',
});

console.log('Local scanner bundle written to dist/local-scanner.mjs');
