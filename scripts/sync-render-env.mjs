#!/usr/bin/env node
/**
 * Mirrors connector credentials into the Render service's environment
 * variables.
 *
 * Render's free tier has an ephemeral disk, so the credential file the server
 * writes at runtime is wiped on every redeploy. The environment variables
 * survive. This script is run by the deploy workflow: it reads the connector
 * secrets from the GitHub Actions secrets and writes them into Render's env
 * vars.
 *
 * Render's `PUT /env-vars` endpoint replaces the whole set, so the existing
 * variables are read first and merged in. Nothing else is ever removed.
 */
import { readFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';

const ROOT = resolve(new URL('..', import.meta.url).pathname);
const RENDER_API = 'https://api.render.com/v1';

const KEYS = [
  'EBAY_CLIENT_ID',
  'EBAY_CLIENT_SECRET',
  'ETSY_API_KEY',
  'SCRAPINGBEE_API_KEY',
  'NOVADA_API_KEY',
  'NOVADA_PROXY_URL',
  'INGEST_TOKEN',
];

function envValue(name) {
  const value = process.env[name]?.trim();
  return value && value.length ? value : undefined;
}

async function main() {
  const apiKey = envValue('RENDER_API_KEY');
  const serviceId = envValue('RENDER_SERVICE_ID');

  if (!apiKey || !serviceId) {
    console.log('RENDER_API_KEY or RENDER_SERVICE_ID not set — skipping env sync.');
    return;
  }

  const credentials = {};
  for (const key of KEYS) {
    const value = envValue(key);
    if (value) credentials[key] = value;
  }
  if (!Object.keys(credentials).length) {
    console.log('No connector credentials in the environment — skipping env sync.');
    return;
  }

  const headers = { accept: 'application/json', authorization: `Bearer ${apiKey}` };

  const listRes = await fetch(`${RENDER_API}/services/${serviceId}/env-vars`, { headers });
  if (!listRes.ok) {
    throw new Error(`Render env list failed (${listRes.status}): ${await listRes.text()}`);
  }

  const existing = await listRes.json();
  const merged = new Map();
  for (const entry of existing) {
    if (!entry?.key) continue;
    if (typeof entry.value !== 'string') {
      throw new Error(`Render did not return the value for ${entry.key} — sync skipped.`);
    }
    merged.set(entry.key, entry.value);
  }
  for (const [key, value] of Object.entries(credentials)) {
    merged.set(key, value);
  }

  const payload = Array.from(merged, ([key, value]) => ({ key, value }));

  const putRes = await fetch(`${RENDER_API}/services/${serviceId}/env-vars`, {
    method: 'PUT',
    headers: { ...headers, 'content-type': 'application/json' },
    body: JSON.stringify(payload),
  });
  if (!putRes.ok) {
    throw new Error(`Render env update failed (${putRes.status}): ${await putRes.text()}`);
  }

  console.log(`Synced ${Object.keys(credentials).join(', ')} into Render env vars.`);
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : error);
  // A failed sync must never block a deploy — the credentials can still be
  // entered in the app and survive until the next restart.
  process.exit(0);
});
