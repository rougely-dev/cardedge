/**
 * Durable credential sync.
 *
 * The runtime credential file lives on the container disk, which Render's free
 * tier wipes on every redeploy or restart. To keep saved connector keys, the
 * server mirrors them into the Render service's environment variables when a
 * Render API key is available — those survive redeploys.
 */

const RENDER_API = 'https://api.render.com/v1';

export interface RenderSyncConfig {
  apiKey: string;
  serviceId: string;
}

export function renderSyncConfig(): RenderSyncConfig | null {
  const apiKey = process.env.RENDER_API_KEY?.trim();
  const serviceId = process.env.RENDER_SERVICE_ID?.trim();
  if (!apiKey || !serviceId) return null;
  return { apiKey, serviceId };
}

/**
 * Pushes keys into the service's Render env vars.
 *
 * Render's `PUT /env-vars` endpoint replaces the *entire* set of environment
 * variables, it does not merge. Sending only the connector keys would
 * therefore delete every other variable of the service (NODE_VERSION,
 * INGEST_TOKEN, the proxy keys, ...). So the existing variables are read
 * first and merged into the payload; only the connector keys are overwritten.
 */
export async function syncKeysToRender(keys: Record<string, string>): Promise<string[]> {
  const config = renderSyncConfig();
  if (!config) return [];

  const listRes = await fetch(`${RENDER_API}/services/${config.serviceId}/env-vars`, {
    headers: { accept: 'application/json', authorization: `Bearer ${config.apiKey}` },
  });
  if (!listRes.ok) throw new Error(`Render env list failed (${listRes.status})`);

  const existing = (await listRes.json()) as { key: string; value?: string }[];

  // Start from what the service already has, so nothing is lost by the
  // replace semantics of the PUT below.
  const merged = new Map<string, string>();
  for (const entry of existing) {
    if (!entry?.key) continue;
    // An entry whose value the API does not return cannot be written back
    // safely. Bailing out is much better than replacing it with an empty
    // value and deleting a secret we cannot restore.
    if (typeof entry.value !== 'string') {
      throw new Error(`Render did not return the value for ${entry.key} — sync skipped`);
    }
    merged.set(entry.key, entry.value);
  }
  for (const [key, value] of Object.entries(keys)) {
    if (!value) continue;
    merged.set(key, value);
  }

  const payload = Array.from(merged, ([key, value]) => ({ key, value }));

  const putRes = await fetch(`${RENDER_API}/services/${config.serviceId}/env-vars`, {
    method: 'PUT',
    headers: {
      accept: 'application/json',
      'content-type': 'application/json',
      authorization: `Bearer ${config.apiKey}`,
    },
    body: JSON.stringify(payload),
  });
  if (!putRes.ok) {
    throw new Error(`Render env update failed (${putRes.status}): ${await putRes.text()}`);
  }

  return Object.keys(keys);
}
