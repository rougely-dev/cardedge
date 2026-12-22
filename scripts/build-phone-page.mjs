#!/usr/bin/env node
/**
 * Generates the permanent "open Card Edge on your phone" page plus a QR code.
 *
 * The page is copied into the web build (public/ is exported to dist/) and is
 * reachable at https://card-edge.onrender.com/open
 */
import { mkdir, writeFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import QRCode from 'qrcode';

const ROOT = resolve(new URL('..', import.meta.url).pathname);
const PUBLIC_DIR = join(ROOT, 'public');

const EXPO_URL = process.env.CARDEDGE_EXPO_URL ?? 'exps://card-edge.onrender.com';

async function main() {
  await mkdir(PUBLIC_DIR, { recursive: true });

  await QRCode.toFile(join(PUBLIC_DIR, 'cardedge-qr.png'), EXPO_URL, {
    width: 720,
    margin: 2,
    color: { dark: '#07080Aff', light: '#ffffffff' },
  });

  await QRCode.toFile(join(PUBLIC_DIR, 'cardedge-qr.svg'), EXPO_URL, {
    width: 720,
    margin: 2,
    color: { dark: '#07080Aff', light: '#ffffffff' },
  });

  const html = `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
    <title>Card Edge — Open on your phone</title>
    <style>
      :root { color-scheme: dark; }
      * { box-sizing: border-box; }
      body {
        margin: 0;
        min-height: 100vh;
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        gap: 22px;
        padding: 32px 20px 48px;
        background: #07080a;
        color: #f5f6f8;
        font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
        text-align: center;
      }
      h1 { margin: 0; font-size: 26px; letter-spacing: -0.4px; }
      p { margin: 0; color: #9aa3b2; font-size: 15px; line-height: 1.5; max-width: 34ch; }
      .open {
        display: inline-block;
        background: #34d399;
        color: #052e22;
        font-weight: 700;
        font-size: 18px;
        text-decoration: none;
        padding: 18px 30px;
        border-radius: 16px;
        box-shadow: 0 10px 30px rgba(52, 211, 153, 0.25);
      }
      .card {
        background: #101318;
        border: 1px solid #1d222b;
        border-radius: 18px;
        padding: 20px;
        width: 100%;
        max-width: 360px;
        display: flex;
        flex-direction: column;
        gap: 12px;
        text-align: left;
      }
      .card h2 { margin: 0; font-size: 15px; text-transform: uppercase; letter-spacing: 1.2px; color: #6f7a8a; }
      ol { margin: 0; padding-left: 20px; color: #cbd2dd; font-size: 15px; line-height: 1.7; }
      code {
        display: block;
        background: #05070a;
        border: 1px solid #1d222b;
        border-radius: 12px;
        padding: 12px 14px;
        font-size: 14px;
        color: #7ee2b8;
        word-break: break-all;
      }
      .qr { width: 100%; max-width: 220px; margin: 0 auto; border-radius: 14px; background: #fff; padding: 8px; }
      .muted { font-size: 13px; color: #6f7a8a; }
    </style>
  </head>
  <body>
    <h1>Card Edge</h1>
    <p>Open the live scanner on this phone. It stays on this same address forever — no tunnel, no computer.</p>
    <a class="open" href="__CARDEDGE_EXPO_URL__">Open in Expo Go</a>
    <img class="qr" src="/cardedge-qr.svg" alt="QR code for __CARDEDGE_EXPO_URL__" />
    <div class="card">
      <h2>How to open it</h2>
      <ol>
        <li>Install <strong>Expo Go</strong> from the App Store or Play Store.</li>
        <li>Tap the green button above (or copy the link below into Expo Go).</li>
        <li>Inside the app, tap the green <strong>radar</strong> button to scan peer-to-peer markets.</li>
      </ol>
      <p class="muted">First load can take up to a minute while the server wakes up. After that it opens instantly.</p>
      <code>__CARDEDGE_EXPO_URL__</code>
      <p class="muted">Web dashboard: <a style="color:#7ee2b8" href="__CARDEDGE_WEB_URL__">__CARDEDGE_WEB_URL__</a></p>
    </div>
    <div class="card">
      <h2>If it still closes</h2>
      <ol>
        <li>Make sure Expo Go is fully closed, then open it once by itself.</li>
        <li>Come back to this page in the browser and tap the green button again.</li>
        <li>Still stuck? Open <a style="color:#7ee2b8" href="__CARDEDGE_WEB_URL__/api/requests">__CARDEDGE_WEB_URL__/api/requests</a> and send us that page — it shows exactly what your phone asked for.</li>
      </ol>
    </div>
  </body>
</html>
`;

  await writeFile(join(PUBLIC_DIR, 'cardedge-phone.html'), html);
  console.log(`Phone page written (${EXPO_URL})`);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
