import { createRequire } from 'node:module';
import { createServer } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { extname, join, normalize, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const wsModule = createRequire(import.meta.url)('ws');
const WebSocketServer = wsModule.WebSocketServer ?? wsModule.Server;
import {
  buildExpoManifest,
  isExpoManifestRequest,
  loadNativeManifest,
  nativeAssetExtensions,
  requestAuthority,
  requestOrigin,
  serializeMultipartManifest,
} from './manifest.mjs';

const ROOT = resolve(fileURLToPath(new URL('..', import.meta.url)));
const DIST = join(ROOT, 'dist');
const PORT = Number(process.env.PORT ?? 3000);
const HOST = process.env.HOST ?? '0.0.0.0';

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.gif': 'image/gif',
  '.ico': 'image/x-icon',
  '.webp': 'image/webp',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.ttf': 'font/ttf',
  '.txt': 'text/plain; charset=utf-8',
  '.map': 'application/json; charset=utf-8',
  '.hbc': 'application/javascript',
};

function sendJson(res, status, body) {
  const payload = JSON.stringify(body);
  res.writeHead(status, {
    'content-type': 'application/json; charset=utf-8',
    'content-length': Buffer.byteLength(payload),
    'cache-control': 'no-store',
  });
  res.end(payload);
}

// Request bodies are buffered in memory, so an oversized upload must be
// rejected before it is fully collected instead of exhausting the heap.
const MAX_BODY_BYTES = 2 * 1024 * 1024;
// Ingest carries whole marketplace listing batches, so it gets a larger cap.
const INGEST_BODY_LIMIT = 8 * 1024 * 1024;

class PayloadTooLargeError extends Error {
  constructor(limit) {
    super(`Payload Too Large: request body exceeds ${limit} bytes`);
    this.name = 'PayloadTooLargeError';
    this.status = 413;
  }
}

async function readBody(req, limit = MAX_BODY_BYTES) {
  const declared = Number(req.headers['content-length'] ?? 0);
  if (Number.isFinite(declared) && declared > limit) {
    // The client announced an oversized body, so the stream is drained
    // without ever being buffered.
    req.resume();
    throw new PayloadTooLargeError(limit);
  }
  const chunks = [];
  let size = 0;
  let overflow = false;
  for await (const chunk of req) {
    size += chunk.length;
    if (size > limit) {
      // Keep draining so the response can be delivered on a healthy socket,
      // but stop buffering so memory stays bounded.
      overflow = true;
      chunks.length = 0;
      continue;
    }
    chunks.push(chunk);
  }
  if (overflow) throw new PayloadTooLargeError(limit);
  return Buffer.concat(chunks).toString('utf8');
}

/**
 * Serves the exported Expo web build with SPA fallback, plus a small JSON API
 * that a live deployment can swap over to real marketplace connectors.
 */
/**
 * Credential writes are privileged. When CONNECTOR_TOKEN is configured on the
 * server, the caller has to present it as a bearer token; when it is not
 * configured the endpoint stays open (single-user deployment).
 */
function connectorAuthorized(req) {
  const expected = process.env.CONNECTOR_TOKEN?.trim();
  if (!expected) return true;
  const provided = (req.headers.authorization ?? '').replace(/^Bearer\s+/i, '').trim();
  return provided === expected;
}

async function handleApi(req, res, url) {  const { scanAll, marketplaceCatalogue, connectorStatus, saveConnectorKeys, maskedKeys, testConnector, ingest } =
    await import('./api/index.mjs');
  const MARKETPLACES = marketplaceCatalogue();

  if (url.pathname === '/api/health') {
    sendJson(res, 200, { status: 'ok', service: 'cardedge', uptime: process.uptime() });
    return true;
  }

  if (url.pathname === '/api/requests') {
    sendJson(res, 200, { count: requestLog.length, requests: requestLog.slice(-200) });
    return true;
  }

  if (url.pathname === '/api/ingest') {
    if (req.method !== 'POST') {
      sendJson(res, 405, { error: 'POST required' });
      return true;
    }
    const expected = process.env.INGEST_TOKEN?.trim();
    const provided = (req.headers.authorization ?? '').replace(/^Bearer\s+/i, '').trim();
    if (expected) {
      if (provided !== expected) {
        sendJson(res, 401, { error: 'Invalid ingest token' });
        return true;
      }
    } else if (process.env.NODE_ENV === 'production') {
      // In production an unauthenticated ingest would let anyone push invented
      // listings into the live feed. Refuse instead of showing fake data.
      sendJson(res, 503, { error: 'Ingest is disabled until INGEST_TOKEN is set on the server' });
      return true;
    }
    const raw = await readBody(req, INGEST_BODY_LIMIT);
    let body = {};
    try {
      body = raw ? JSON.parse(raw) : {};
    } catch {
      sendJson(res, 400, { error: 'Invalid JSON body' });
      return true;
    }
    const result = ingest(body);
    sendJson(res, 200, { ...result, connectors: connectorStatus() });
    return true;
  }

  if (url.pathname === '/api/connectors') {
    if (req.method === 'POST') {
      // Writing credentials is privileged on a publicly reachable endpoint.
      if (!connectorAuthorized(req)) {
        sendJson(res, 401, { error: 'Connector token required' });
        return true;
      }
      const raw = await readBody(req);
      let body = {};
      try {
        body = raw ? JSON.parse(raw) : {};
      } catch {
        sendJson(res, 400, { error: 'Invalid JSON body' });
        return true;
      }
      const saved = await saveConnectorKeys(body);
      // Only the key names and masked values are echoed back - never the secret.
      sendJson(res, 200, {
        connectors: connectorStatus(),
        saved: saved.saved,
        masked: saved.masked,
      });
      return true;
    }
    sendJson(res, 200, { connectors: connectorStatus(), masked: maskedKeys() });
    return true;
  }

  if (url.pathname === '/api/connectors/test') {
    if (req.method === 'POST') {
      if (!connectorAuthorized(req)) {
        sendJson(res, 401, { error: 'Connector token required' });
        return true;
      }
      const raw = await readBody(req);
      let body = {};
      try {
        body = raw ? JSON.parse(raw) : {};
      } catch {
        sendJson(res, 400, { error: 'Invalid JSON body' });
        return true;
      }
      const marketplace = String(body.marketplace ?? 'ebay').toLowerCase();
      // Credentials in the body are tested but never stored here.
      const result = await testConnector(marketplace, body.credentials ?? {});
      sendJson(res, 200, { ...result, connectors: connectorStatus() });
      return true;
    }
    const marketplace = (url.searchParams.get('marketplace') ?? 'ebay').toLowerCase();
    if (!connectorAuthorized(req)) {
      sendJson(res, 401, { error: 'Connector token required' });
      return true;
    }
    const result = await testConnector(marketplace);
    sendJson(res, 200, { ...result, connectors: connectorStatus() });
    return true;
  }

  if (url.pathname === '/api/marketplaces') {
    sendJson(res, 200, { marketplaces: MARKETPLACES });
    return true;
  }

  if (url.pathname === '/api/scan') {
    const requested = (url.searchParams.get('marketplaces') ?? '')
      .split(',')
      .map((m) => m.trim())
      .filter(Boolean);
    const query = url.searchParams.get('q') ?? '';
    const marketplaces = requested.length
      ? requested.filter((m) => MARKETPLACES.some((x) => x.id === m))
      : MARKETPLACES.map((m) => m.id);

    const { listings, reports, liveSources, demoSources, upstreamFetches } = await scanAll(
      marketplaces,
      query
    );
    sendJson(res, 200, {
      listings,
      reports,
      liveSources,
      demoSources,
      upstreamFetches,
      count: listings.length,
      scannedAt: new Date().toISOString(),
    });
    return true;
  }

  if (req.method === 'POST' && url.pathname === '/api/scan') {
    const raw = await readBody(req);
    let body = {};
    try {
      body = raw ? JSON.parse(raw) : {};
    } catch {
      sendJson(res, 400, { error: 'Invalid JSON body' });
      return true;
    }
    const marketplaces = (body.marketplaces ?? []).filter((m) =>
      MARKETPLACES.some((x) => x.id === m)
    );
    const ids = marketplaces.length ? marketplaces : MARKETPLACES.map((m) => m.id);
    const { listings, reports, liveSources, demoSources, upstreamFetches } = await scanAll(
      ids,
      body.query ?? ''
    );
    sendJson(res, 200, {
      listings,
      reports,
      liveSources,
      demoSources,
      upstreamFetches,
      count: listings.length,
      scannedAt: new Date().toISOString(),
    });
    return true;
  }

  return false;
}

async function serveFile(res, filePath, immutable, contentType) {
  try {
    const data = await readFile(filePath);
    res.writeHead(200, {
      'content-type': contentType ?? MIME[extname(filePath).toLowerCase()] ?? 'application/octet-stream',
      'content-length': data.length,
      'cache-control': immutable ? 'public, max-age=31536000, immutable' : 'no-cache',
    });
    res.end(data);
  } catch {
    res.writeHead(404, { 'content-type': 'text/plain; charset=utf-8' });
    res.end('Not found');
  }
}

/**
 * Serves the exported native bundle for a platform at Metro's canonical path.
 */
async function serveNativeBundle(res, platform) {
  const native = await loadNativeManifest();
  const target = native?.platforms?.[platform] ?? native?.platforms?.ios;
  if (!target) {
    res.writeHead(404, { 'content-type': 'text/plain; charset=utf-8' });
    res.end('Not found');
    return;
  }
  // The bundle is plain JavaScript (Expo Go cannot run Hermes bytecode), so the
  // content type follows the real file extension.
  await serveFile(res, join(DIST, target.bundle), true, MIME[extname(target.bundle).toLowerCase()]);
}

/**
 * Serves a QR code for the Expo link of whichever host the phone is using.
 */
async function serveQrCode(res, format, origin) {
  const host = String(origin).replace(/^https?:\/\//, '');
  const expoUrl = `exps://${host}`;
  try {
    const { default: QRCode } = await import('qrcode');
    const buffer = format === 'png'
      ? await QRCode.toBuffer(expoUrl, {
          width: 720,
          margin: 2,
          color: { dark: '#07080Aff', light: '#ffffffff' },
        })
      : Buffer.from(
          await QRCode.toString(expoUrl, {
            type: 'svg',
            width: 720,
            margin: 2,
            color: { dark: '#07080Aff', light: '#ffffffff' },
          }),
          'utf8'
        );
    res.writeHead(200, {
      'content-type': format === 'png' ? MIME['.png'] : MIME['.svg'],
      'content-length': buffer.length,
      'cache-control': 'no-cache',
    });
    res.end(buffer);
  } catch {
    res.writeHead(404, { 'content-type': 'text/plain; charset=utf-8' });
    res.end('Not found');
  }
}

/**
 * Serves the "open on your phone" page. The Expo link and QR code are rewritten
 * for the host the phone actually used, so the same page works on Render and on
 * any temporary tunnel without a rebuild.
 */
async function servePhonePage(res, origin) {
  const host = String(origin).replace(/^https?:\/\//, '');
  const expoUrl = `exps://${host}`;
  try {
    const template = await readFile(join(DIST, 'cardedge-phone.html'), 'utf8');
    const body = template
      .replaceAll('__CARDEDGE_EXPO_URL__', expoUrl)
      .replaceAll('__CARDEDGE_WEB_URL__', origin);
    const payload = Buffer.from(body, 'utf8');
    res.writeHead(200, {
      'content-type': MIME['.html'],
      'content-length': payload.length,
      'cache-control': 'no-cache',
    });
    res.end(payload);
  } catch {
    res.writeHead(404, { 'content-type': 'text/plain; charset=utf-8' });
    res.end('Not found');
  }
}

/**
 * Serves the permanent Expo Go manifest so the phone can open the app from
 * `exps://card-edge.onrender.com` without a Metro server or tunnel.
 */
async function serveExpoManifest(req, res, url) {
  const native = await loadNativeManifest();
  if (!native) {
    res.writeHead(503, { 'content-type': 'text/plain; charset=utf-8' });
    res.end('Native bundle not built yet');
    return;
  }

  const platform = (
    req.headers['expo-platform'] ??
    req.headers['exponent-platform'] ??
    url.searchParams.get('platform') ??
    'ios'
  )
    .toString()
    .toLowerCase();

  const origin = requestOrigin(req);
  const manifest = buildExpoManifest(native, platform, origin, requestAuthority(req));
  if (!manifest) {
    res.writeHead(404, { 'content-type': 'text/plain; charset=utf-8' });
    res.end('No bundle for platform ' + platform);
    return;
  }

  const accept = String(req.headers.accept ?? '');
  const wantsMultipart = accept.includes('multipart/mixed');

  if (wantsMultipart) {
    const { contentType, body } = serializeMultipartManifest(manifest);
    res.writeHead(200, {
      'content-type': contentType,
      'content-length': Buffer.byteLength(body),
      'expo-protocol-version': '0',
      'expo-sfv-version': '0',
      'cache-control': 'private, max-age=0',
    });
    res.end(body);
    return;
  }

  const payload = JSON.stringify(manifest);
  res.writeHead(200, {
    'content-type': 'application/json; charset=utf-8',
    'content-length': Buffer.byteLength(payload),
    'expo-protocol-version': '0',
    'expo-sfv-version': '0',
    'cache-control': 'private, max-age=0',
  });
  res.end(payload);
}

async function serveScanner(res, origin) {
  try {
    const data = await readFile(join(DIST, 'local-scanner.mjs'), 'utf8');
    const body = data.replaceAll('__CARDEDGE_ORIGIN__', origin);
    const payload = Buffer.from(body, 'utf8');
    res.writeHead(200, {
      'content-type': 'text/javascript; charset=utf-8',
      'content-length': payload.length,
      'cache-control': 'no-cache',
    });
    res.end(payload);
  } catch {
    res.writeHead(404, { 'content-type': 'text/plain; charset=utf-8' });
    res.end('Not found');
  }
}

/**
 * Keeps a short ring buffer of recent requests so the phone's behaviour can be
 * inspected from the public `/api/requests` endpoint (no SSH needed).
 */
const requestLog = [];

function recordRequest(req, url, status) {
  requestLog.push({
    at: new Date().toISOString(),
    method: req.method,
    path: url.pathname,
    query: url.searchParams.toString(),
    status,
    ua: req.headers['user-agent'] ?? '',
    accept: req.headers.accept ?? '',
    expoPlatform: req.headers['expo-platform'] ?? req.headers['exponent-platform'] ?? '',
    expectSignature: req.headers['expo-expect-signature'] ?? '',
    referer: req.headers.referer ?? '',
  });
  if (requestLog.length > 300) requestLog.shift();
}

/**
 * Mirrors request logs to an external collector (when LOG_SINK is set) so we can
 * see exactly what the phone asks for. Never blocks the response.
 */
function reportRequest(req, url) {
  const sink = process.env.LOG_SINK?.trim();
  if (!sink) return;
  const line = {
    at: new Date().toISOString(),
    method: req.method,
    path: url.pathname,
    query: url.searchParams.toString(),
    ua: req.headers['user-agent'] ?? '',
    accept: req.headers.accept ?? '',
    expoPlatform: req.headers['expo-platform'] ?? req.headers['exponent-platform'] ?? '',
  };
  fetch(sink, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(line),
  }).catch(() => {});
}

const server = createServer(async (req, res) => {
  const url = new URL(req.url ?? '/', `http://${req.headers.host ?? 'localhost'}`);
  reportRequest(req, url);
  res.on('finish', () => recordRequest(req, url, res.statusCode));

  if (url.pathname.startsWith('/api/')) {
    try {
      const handled = await handleApi(req, res, url);
      if (handled) return;
    } catch (error) {
      const status =
        error && typeof error.status === 'number' ? error.status : 500;
      sendJson(res, status, {
        error: error instanceof Error ? error.message : 'Internal error',
      });
      return;
    }
    sendJson(res, 404, { error: 'Unknown endpoint' });
    return;
  }

  if (url.pathname === '/status') {
    const payload = 'packager-status:running';
    res.writeHead(200, {
      'content-type': 'text/plain; charset=utf-8',
      'content-length': Buffer.byteLength(payload),
      'cache-control': 'no-cache',
    });
    res.end(payload);
    return;
  }

  if (url.pathname === '/cardedge-qr.svg' || url.pathname === '/cardedge-qr.png') {
    await serveQrCode(res, url.pathname.endsWith('.png') ? 'png' : 'svg', requestOrigin(req));
    return;
  }

  if (url.pathname === '/open') {
    await servePhonePage(res, requestOrigin(req));
    return;
  }

  if (url.pathname === '/local-scanner.mjs') {
    const forwardedProto = String(req.headers['x-forwarded-proto'] ?? '').split(',')[0].trim();
    const proto = forwardedProto || 'https';
    await serveScanner(res, `${proto}://${req.headers.host ?? 'localhost'}`);
    return;
  }

  // Expo Go sometimes builds the bundle URL itself from `mainModuleName`
  // instead of using the manifest's launch asset, so serve the exported bundle
  // at Metro's canonical path too.
  if (url.pathname === '/node_modules/expo-router/entry.bundle') {
    const platform = (
      req.headers['expo-platform'] ??
      req.headers['exponent-platform'] ??
      url.searchParams.get('platform') ??
      'ios'
    )
      .toString()
      .toLowerCase();
    await serveNativeBundle(res, platform);
    return;
  }

  const manifestPath =
    url.pathname === '/' ||
    url.pathname === '/manifest' ||
    url.pathname === '/index.exp';
  const staticPath =
    url.pathname.startsWith('/_expo/') || url.pathname.startsWith('/assets/');

  if (
    (manifestPath || url.searchParams.has('platform')) &&
    !staticPath &&
    isExpoManifestRequest(req, url)
  ) {
    await serveExpoManifest(req, res, url);
    return;
  }

  const requested = normalize(decodeURIComponent(url.pathname)).replace(/^(\.\.[/\\])+/, '');
  const target = join(DIST, requested);

  const native = await loadNativeManifest();
  const assetExtensions = nativeAssetExtensions(native);
  const assetExt = assetExtensions.get(requested.replace(/^\//, ''));

  try {
    const info = await stat(target);
    if (info.isFile()) {
      await serveFile(
        res,
        target,
        requested.startsWith('/_expo/static/'),
        assetExt ? MIME[`.${assetExt}`] : undefined
      );
      return;
    }
    if (info.isDirectory()) {
      const index = join(target, 'index.html');
      try {
        await stat(index);
        await serveFile(res, index, false);
        return;
      } catch {
        // fall through to the SPA entry
      }
    }
  } catch {
    // unknown path -> SPA entry
  }

  await serveFile(res, join(DIST, 'index.html'), false);
});

/**
 * Expo Go opens a websocket to `<host>/message` for its dev-tools channel. The
 * static server has no bundler to talk to, so we accept the connection and
 * answer the only request Expo Go actually sends (`getid`).
 */
const messageSockets = new WebSocketServer({ noServer: true });

messageSockets.on('connection', (socket) => {
  const clientId = `cardedge-${Math.random().toString(36).slice(2, 10)}`;
  socket.on('message', (raw) => {
    let message;
    try {
      message = JSON.parse(String(raw));
    } catch {
      return;
    }
    if (!message?.id) return;
    if (message.method === 'getid') {
      socket.send(JSON.stringify({ id: message.id, result: clientId }));
    }
  });
  socket.on('error', () => {});
});

server.on('upgrade', (req, socket, head) => {
  const { pathname } = new URL(req.url ?? '/', `http://${req.headers.host ?? 'localhost'}`);
  if (pathname !== '/message') {
    socket.destroy();
    return;
  }
  messageSockets.handleUpgrade(req, socket, head, (ws) => {
    messageSockets.emit('connection', ws, req);
  });
});

server.listen(PORT, HOST, () => {
  console.log(`Card Edge listening on http://${HOST}:${PORT}`);
});
