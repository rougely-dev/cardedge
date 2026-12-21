#!/usr/bin/env node
/**
 * Render management helper.
 *
 * Uses the Render REST API so deployment tasks (env vars, deploys, logs,
 * service status) can be handled from the terminal instead of the dashboard.
 *
 * Usage:
 *   RENDER_API_KEY=... node scripts/render.mjs services
 *   RENDER_API_KEY=... node scripts/render.mjs owners
 *   RENDER_API_KEY=... node scripts/render.mjs create-web [name] [repo] [branch]
 *   RENDER_API_KEY=... node scripts/render.mjs env <serviceId> KEY=VALUE KEY2=VALUE2
 *   RENDER_API_KEY=... node scripts/render.mjs env-list <serviceId>
 *   RENDER_API_KEY=... node scripts/render.mjs deploy <serviceId> [commitId]
 *   RENDER_API_KEY=... node scripts/render.mjs status <serviceId>
 *   RENDER_API_KEY=... node scripts/render.mjs logs <serviceId> [lines]
 *   RENDER_API_KEY=... node scripts/render.mjs tail <serviceId>
 *   RENDER_API_KEY=... node scripts/render.mjs by-name <name>
 *
 * The API key is read from RENDER_API_KEY and is never written to disk.
 */

const BASE = 'https://api.render.com/v1';
const API_KEY = process.env.RENDER_API_KEY?.trim();

if (!API_KEY) {
  console.error('RENDER_API_KEY is not set. Create a key at https://dashboard.render.com/u/settings?add-api-key');
  process.exit(1);
}

async function api(path, options = {}) {
  const res = await fetch(`${BASE}${path}`, {
    ...options,
    headers: {
      accept: 'application/json',
      authorization: `Bearer ${API_KEY}`,
      ...(options.body ? { 'content-type': 'application/json' } : {}),
      ...(options.headers ?? {}),
    },
  });
  const text = await res.text();
  let body;
  try {
    body = text ? JSON.parse(text) : null;
  } catch {
    body = text;
  }
  if (!res.ok) {
    const message = body?.message ?? body?.error ?? text;
    throw new Error(`${options.method ?? 'GET'} ${path} failed (${res.status}): ${message}`);
  }
  return body;
}

const [, , command, ...args] = process.argv;

async function listServices() {
  const services = await api('/services?limit=50');
  const list = Array.isArray(services) ? services : services.services ?? [];
  for (const s of list) {
    console.log(
      [
        s.id,
        (s.name ?? '').padEnd(16),
        (s.type ?? '').padEnd(12),
        (s.serviceDetails?.name ?? '').padEnd(24),
        s.serviceDetails?.url ?? s.service?.url ?? '',
        s.serviceDetails?.runtime ?? '',
        s.serviceDetails?.plan ?? '',
      ].join('  ')
    );
  }
  if (!list.length) console.log('No services found.');
  return list;
}

async function listOwners() {
  const owners = await api('/owners');
  const list = Array.isArray(owners) ? owners : owners.owners ?? [];
  for (const o of list) {
    console.log(`${o.id}  ${o.name ?? ''}  ${o.type ?? ''}`);
  }
  if (!list.length) console.log('No workspaces found.');
  return list;
}

async function createWebService(name, repo, branch) {
  const owners = await api('/owners');
  const list = Array.isArray(owners) ? owners : owners.owners ?? [];
  if (!list.length) throw new Error('No Render workspace available for this key.');
  const ownerId = list[0].id;

  const payload = {
    type: 'web',
    name,
    ownerId,
    repo,
    branch,
    autoDeployTrigger: 'commit',
    serviceDetails: {
      runtime: 'node',
      plan: 'free',
      region: 'oregon',
      buildCommand: 'npm install --no-audit --no-fund --legacy-peer-deps && npm run build:all',
      startCommand: 'npm run start',
      healthCheckPath: '/api/health',
      renderSubdomainPolicy: 'enabled',
    },
    envVars: [
      { key: 'NODE_VERSION', value: '20.18.0' },
      { key: 'NODE_ENV', value: 'production' },
      { key: 'EBAY_CLIENT_ID', value: '' },
      { key: 'EBAY_CLIENT_SECRET', value: '' },
      { key: 'ETSY_API_KEY', value: '' },
      { key: 'NOVADA_API_KEY', value: '' },
      { key: 'NOVADA_PROXY_URL', value: '' },
      { key: 'SCRAPINGBEE_API_KEY', value: '' },
      { key: 'RENDER_API_KEY', value: '' },
      { key: 'INGEST_TOKEN', value: '' },
    ],
  };

  const created = await api('/services', { method: 'POST', body: JSON.stringify(payload) });
  console.log(`Created service: ${created.id} ${created.name}`);
  console.log(`URL: ${created.serviceDetails?.url ?? ''}`);
  return created;
}

async function findByName(name) {
  const services = await api('/services?limit=50');
  const list = Array.isArray(services) ? services : services.services ?? [];
  const match = list.find((s) => s.name === name || s.serviceDetails?.name === name);
  if (!match) throw new Error(`No service named "${name}".`);
  console.log(`serviceId=${match.id}`);
  return match;
}

async function setEnv(serviceId, pairs) {
  const payload = pairs.map((pair) => {
    const index = pair.indexOf('=');
    if (index < 0) throw new Error(`Expected KEY=VALUE, got "${pair}"`);
    return { key: pair.slice(0, index), value: pair.slice(index + 1) };
  });
  const result = await api(`/services/${serviceId}/env-vars`, {
    method: 'PUT',
    body: JSON.stringify(payload),
  });
  console.log(`Set ${payload.length} env var(s) on ${serviceId}: ${payload.map((p) => p.key).join(', ')}`);
  return result;
}

async function listEnv(serviceId) {
  const vars = await api(`/services/${serviceId}/env-vars`);
  const list = Array.isArray(vars) ? vars : vars.envVars ?? [];
  if (!list.length) {
    console.log('No env vars set.');
    return;
  }
  for (const v of list) {
    const value = v.value ?? '';
    const masked = value.length > 6 ? `${value.slice(0, 3)}…${value.slice(-2)}` : '••••';
    console.log(`${v.key} = ${v.value ? masked : '(empty)'}  [${v.value ? 'set' : 'unset'}]`);
  }
}

async function deploy(serviceId, commitId) {
  const body = commitId ? { clearCache: 'do_not_clear', commitId } : { clearCache: 'do_not_clear' };
  const result = await api(`/services/${serviceId}/deploys`, { method: 'POST', body: JSON.stringify(body) });
  console.log(`Deploy triggered: ${result.id ?? JSON.stringify(result)}`);
  return result;
}

async function status(serviceId) {
  const s = await api(`/services/${serviceId}`);
  console.log(`name:      ${s.name}`);
  console.log(`url:       ${s.serviceDetails?.url ?? ''}`);
  console.log(`runtime:   ${s.serviceDetails?.runtime ?? ''}`);
  console.log(`plan:      ${s.serviceDetails?.plan ?? ''}`);
  console.log(`branch:    ${s.serviceDetails?.branch ?? ''}`);
  console.log(`build:     ${s.serviceDetails?.buildCommand ?? ''}`);
  console.log(`start:     ${s.serviceDetails?.startCommand ?? ''}`);
  const deploys = await api(`/services/${serviceId}/deploys?limit=5`);
  const list = Array.isArray(deploys) ? deploys : deploys.deploys ?? [];
  console.log('recent deploys:');
  for (const d of list) {
    console.log(`  ${d.id}  ${d.status}  ${d.commit?.message?.slice(0, 60) ?? ''}`);
  }
  return s;
}

async function logs(serviceId, lines = 60) {
  const res = await fetch(`${BASE}/services/${serviceId}/logs?limit=${lines}`, {
    headers: { accept: 'application/json', authorization: `Bearer ${API_KEY}` },
  });
  if (!res.ok) throw new Error(`Logs failed (${res.status}): ${await res.text()}`);
  const body = await res.json();
  const entries = Array.isArray(body) ? body : body.logLines ?? [];
  for (const line of entries) {
    const timestamp = line.timestamp ? new Date(line.timestamp).toISOString().slice(11, 19) : '  --:--:--';
    console.log(`${timestamp} ${line.level ?? 'info'} ${line.text ?? ''}`);
  }
}

async function tail(serviceId) {
  console.log('Streaming logs (Ctrl+C to stop)…');
  const res = await fetch(`${BASE}/services/${serviceId}/logs?follow=true`, {
    headers: { accept: 'application/json', authorization: `Bearer ${API_KEY}` },
  });
  if (!res.body) throw new Error('No log stream returned.');
  const reader = res.body.getReader();
  const decoder = new TextDecoder();
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    process.stdout.write(decoder.decode(value, { stream: true }));
  }
}

const commands = {
  services: () => listServices(),
  owners: () => listOwners(),
  'create-web': () => createWebService(args[0] ?? 'cardedge-web', args[1] ?? 'https://github.com/rougely-dev/cardedge', args[2] ?? 'master'),
  'by-name': () => findByName(args[0]),
  env: () => setEnv(args[0], args.slice(1)),
  'env-list': () => listEnv(args[0]),
  deploy: () => deploy(args[0], args[1]),
  status: () => status(args[0]),
  logs: () => logs(args[0], Number(args[1] ?? 60)),
  tail: () => tail(args[0]),
};

try {
  const handler = commands[command];
  if (!handler) {
    console.error(`Unknown command "${command}". Available: ${Object.keys(commands).join(', ')}`);
    process.exit(1);
  }
  await handler();
} catch (error) {
  console.error(error instanceof Error ? error.message : String(error));
  process.exit(1);
}
