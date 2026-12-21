import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';

/**
 * Runtime credential store.
 *
 * Environment variables are the source of truth, but they can only be changed
 * through a redeploy. This file lets a connector key be saved from the app
 * without a redeploy. It lives outside the web bundle, is never served as a
 * static file, and is written with owner-only permissions.
 */

export interface ConnectorKeys {
  EBAY_CLIENT_ID?: string;
  EBAY_CLIENT_SECRET?: string;
  ETSY_API_KEY?: string;
  SCRAPINGBEE_API_KEY?: string;
  NOVADA_API_KEY?: string;
  NOVADA_PROXY_URL?: string;
}

const ALLOWED = new Set([
  'EBAY_CLIENT_ID',
  'EBAY_CLIENT_SECRET',
  'ETSY_API_KEY',
  'SCRAPINGBEE_API_KEY',
  'NOVADA_API_KEY',
  'NOVADA_PROXY_URL',
]);

const FILE = process.env.CREDENTIALS_FILE ?? join(process.cwd(), '.cardedge-credentials.json');

function read(): ConnectorKeys {
  try {
    if (!existsSync(FILE)) return {};
    const parsed = JSON.parse(readFileSync(FILE, 'utf8')) as ConnectorKeys;
    return parsed ?? {};
  } catch {
    return {};
  }
}

function write(keys: ConnectorKeys): void {
  try {
    mkdirSync(dirname(FILE), { recursive: true });
    writeFileSync(FILE, JSON.stringify(keys, null, 2), { mode: 0o600 });
  } catch {
    // Read-only filesystem (e.g. some PaaS builders) — env vars still work.
  }
}

export function getKeys(): ConnectorKeys {
  return read();
}

/** Saves keys, ignoring anything outside the allowlist. Returns the saved keys. */
export function saveKeys(input: Record<string, string | undefined>): ConnectorKeys {
  const current = read();
  const next: ConnectorKeys = { ...current };

  for (const [key, value] of Object.entries(input)) {
    if (!ALLOWED.has(key)) continue;
    const trimmed = value?.trim();
    if (!trimmed) continue;
    next[key as keyof ConnectorKeys] = trimmed;
  }

  write(next);
  return next;
}

/** Resolves a key from the runtime store first, then the environment. */
export function resolveKey(key: keyof ConnectorKeys): string | undefined {
  const stored = read()[key];
  if (stored?.trim()) return stored.trim();
  const fromEnv = process.env[key]?.trim();
  return fromEnv?.length ? fromEnv : undefined;
}

export function hasKey(key: keyof ConnectorKeys): boolean {
  return Boolean(resolveKey(key));
}
