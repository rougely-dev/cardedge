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
 * Pushes keys into the service's Render env vars. Existing values for the
 * same keys are replaced; other env vars are left untouched.
 */
export async function syncKeysToRender(keys: Record<string, string>): Promise<string[]> {
  const config = renderSyncConfig();
  if (!config) return [];

  const listRes = await fetch(`${RENDER_API}/services/${config.serviceId}/env-vars`, {
    headers: { accept: 'application/json', authorization: `Bearer ${config.apiKey}` },
  });
  if (!listRes.ok) throw new Error(`Render env list failed (${listRes.status})`);

  const existing = (await listRes.json()) as { key: string; value?: string }[];
  const existingMap = new Map(existing.map((v) => [v.key, v.value ?? '']));

  const payload = Object.entries(keys).map(([key, value]) => {
    const current = existingMap.get(key);
    if (current === value) return { key, value };
    return { key, value, ...(current === undefined ? {} : {}) };
  });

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

  return payload.map((p) => p.key);
}
