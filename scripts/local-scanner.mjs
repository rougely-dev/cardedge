#!/usr/bin/env node
/**
 * Card Edge Local Scanner
 *
 * Mercari, Depop, Poshmark, Vinted, OfferUp and Whatnot block cloud servers
 * with Cloudflare/Akamai (403). They do NOT block a normal home broadband
 * connection — so this script runs on YOUR computer, fetches real listings over
 * your home IP, and pushes them to the hosted Card Edge app.
 *
 * No API keys. No proxy. No credits. No limits beyond the marketplaces' own
 * rate limits and being a courteous visitor.
 *
 * Two modes:
 *   1. Browser mode (recommended) — uses a real headless Chrome so JavaScript
 *      rendered listings and their background API calls are visible.
 *   2. Fetch mode — plain HTTP, works for sites that embed results in the
 *      served HTML.
 *
 * Setup:
 *   npm install puppeteer
 *   node local-scanner.mjs --token YOUR_INGEST_TOKEN
 *
 * Usage:
 *   node local-scanner.mjs
 *   node local-scanner.mjs --query "wemby prizm"
 *   node local-scanner.mjs --token YOUR_INGEST_TOKEN
 *   node local-scanner.mjs --post https://cardedge.onrender.com
 *   node local-scanner.mjs --dry-run
 *   node local-scanner.mjs --test          # check what is reachable
 *
 * Environment:
 *   CARDEDGE_URL            hosted app base URL
 *   CARDEDGE_INGEST_TOKEN   shared secret for the /api/ingest endpoint
 */

import { extractListingsFromHtml, collectListings, balancedObject } from '../src/lib/adapters/live/extract.ts';

const args = process.argv.slice(2);
const getArg = (name, fallback) => {
  const i = args.indexOf(`--${name}`);
  return i >= 0 && args[i + 1] ? args[i + 1] : fallback;
};
const hasFlag = (name) => args.includes(`--${name}`);

const POST_URL = getArg('post', process.env.CARDEDGE_URL ?? '__CARDEDGE_ORIGIN__');
const INGEST_TOKEN = getArg('token', process.env.CARDEDGE_INGEST_TOKEN ?? '');
const QUERY = getArg('query', '');
const DRY_RUN = hasFlag('dry-run');
const TEST_ONLY = hasFlag('test');
const FORCE_FETCH = hasFlag('fetch');
const PER_MARKET = Number(getArg('limit', '15'));
const DELAY_MS = Number(getArg('delay', '1500'));

const UA =
  'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36';

const MARKETPLACES = [
  {
    id: 'mercari',
    name: 'Mercari',
    url: (q) => `https://www.mercari.com/search?keyword=${encodeURIComponent(q)}&status=on_sale`,
    itemSelectors: ['a[href*="/item/"]', 'li[data-testid="item"] a', 'a[href*="/jp/items/"]'],
  },
  {
    id: 'depop',
    name: 'Depop',
    url: (q) => `https://www.depop.com/search/?q=${encodeURIComponent(q)}&sort_by=newest`,
    itemSelectors: ['a[href*="/products/"]', '[data-testid="product-card"] a', 'a[href*="/item/"]'],
  },
  {
    id: 'poshmark',
    name: 'Poshmark',
    url: (q) => `https://www.poshmark.com/search?q=${encodeURIComponent(q)}&sort=recent`,
    itemSelectors: ['a[href*="/listing/"]', '[data-test="listing-tile"] a', 'a[href*="/pm/"]'],
  },
  {
    id: 'vinted',
    name: 'Vinted',
    url: (q) => `https://www.vinted.com/catalog?search_text=${encodeURIComponent(q)}&order=newest_first`,
    itemSelectors: ['a[href*="/item/"]', '[data-testid="product-item"] a', '.feed__item a'],
  },
  {
    id: 'offerup',
    name: 'OfferUp',
    url: (q) => `https://www.offerup.com/search?q=${encodeURIComponent(q)}&sort=recent`,
    itemSelectors: ['a[href*="/item/"]', '[data-testid="listing-card"] a', 'a[href*="/listing/"]'],
  },
  {
    id: 'whatnot',
    name: 'Whatnot',
    url: (q) => `https://www.whatnot.com/search?query=${encodeURIComponent(q)}&sort=new`,
    itemSelectors: ['a[href*="/listing/"]', '[data-testid="auction-card"] a', 'a[href*="/live/"]'],
  },
];

const DEFAULT_TERMS = [
  'mbappe prizm',
  'wembanyama prizm',
  'bellingham prizm',
  'ohtani prizm',
  'haaland prizm',
];

function headers() {
  return {
    'user-agent': UA,
    accept: 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
    'accept-language': 'en-US,en;q=0.9',
  };
}

/* ------------------------------------------------------------------ */
/* Listing normalisation                                               */
/* ------------------------------------------------------------------ */

function normalize(marketplaceId, item, pageUrl) {
  const gradeMatch = /\b(PSA|BGS|CGC|SGC)\s*(\d{1,2}(?:\.\d)?)\b/i.exec(item.title);
  const condition = gradeMatch ? 'graded' : 'raw';
  const grading = gradeMatch
    ? {
        grader: gradeMatch[1].toUpperCase(),
        grade: Math.floor(parseFloat(gradeMatch[2])),
        sub:
          parseFloat(gradeMatch[2]) % 1
            ? String(Math.round((parseFloat(gradeMatch[2]) % 1) * 10))
            : undefined,
      }
    : { grader: 'Raw' };

  let url = pageUrl;
  if (item.url) {
    try {
      url = new URL(item.url, pageUrl).toString();
    } catch {
      /* keep page url */
    }
  }

  const sellerRaw = item.raw?.seller ?? item.raw?.shop ?? item.raw?.username ?? item.raw?.sellerName;
  const seller =
    typeof sellerRaw === 'string'
      ? sellerRaw
      : sellerRaw && typeof sellerRaw === 'object'
        ? sellerRaw.username ?? sellerRaw.shop_name ?? sellerRaw.name ?? 'Seller'
        : 'Seller';

  return {
    marketplace: marketplaceId,
    title: item.title,
    description: item.title,
    price: item.price,
    shipping: item.shipping ?? 0,
    url,
    seller,
    condition,
    grading,
    listedAt: new Date().toISOString(),
    location: typeof item.raw?.location === 'string' ? item.raw.location : '',
  };
}

function dedupe(listings) {
  return listings.filter(
    (item, index, arr) => arr.findIndex((o) => o.url === item.url && o.title === item.title) === index
  );
}

/* ------------------------------------------------------------------ */
/* Browser mode                                                        */
/* ------------------------------------------------------------------ */

async function loadPuppeteer() {
  try {
    const mod = await import('puppeteer');
    return mod.default ?? mod;
  } catch {
    return null;
  }
}

/** Runs one marketplace search in a real browser and returns its listings. */
async function scanInBrowser(browser, marketplace, term) {
  const page = await browser.newPage();
  await page.setUserAgent(UA);
  await page.setExtraHTTPHeaders({ 'accept-language': 'en-US,en;q=0.9' });

  const collected = [];

  // Capture JSON the page fetches in the background — this is where most
  // modern storefronts actually deliver their listing data.
  page.on('response', async (res) => {
    const contentType = res.headers()['content-type'] ?? '';
    if (!contentType.includes('json')) return;
    let body;
    try {
      body = await res.text();
    } catch {
      return;
    }
    if (!body || body.length < 40) return;
    try {
      for (const item of collectListings(JSON.parse(body))) {
        collected.push({ ...item, url: item.url ?? res.url() });
      }
    } catch {
      // Some responses are JSON fragments; try balanced-object extraction.
      const brace = body.indexOf('{');
      if (brace < 0) return;
      const block = balancedObject(body, brace);
      if (!block) return;
      try {
        for (const item of collectListings(JSON.parse(block))) {
          collected.push({ ...item, url: item.url ?? res.url() });
        }
      } catch {
        return;
      }
    }
  });

  let status = 0;
  try {
    const response = await page.goto(marketplace.url(term), {
      waitUntil: 'domcontentloaded',
      timeout: 45000,
    });
    status = response?.status() ?? 0;
    await new Promise((r) => setTimeout(r, 6000));

    // Also scrape the rendered DOM for listing cards.
    const domItems = await page.evaluate((selectors) => {
      const out = [];
      const seen = new Set();
      for (const selector of selectors) {
        for (const el of document.querySelectorAll(selector)) {
          const href = el.getAttribute('href');
          if (!href) continue;
          const card = el.closest('li, article, [data-testid], [class*="card"], [class*="tile"]') ?? el;
          const text = (card.innerText ?? el.innerText ?? '').replace(/\s+/g, ' ').trim();
          const priceMatch = text.match(/\$\s?([\d,]+(?:\.\d{2})?)/);
          if (!priceMatch) continue;
          // A placeholder price ("$1, make an offer") is not a real asking price.
          const amount = parseFloat(priceMatch[1].replace(/,/g, ''));
          if (!(amount >= 2)) continue;
          if (/make\s+an?\s+offer|name\s+your\s+(price|offer)|open\s+to\s+offers?|or\s+best\s+offer|price\s+on\s+request/i.test(text)) continue;
          const title = text.split(/\$\s?[\d,]+(?:\.\d{2})?/)[0].trim();
          if (title.length < 6) continue;
          const key = `${href}|${title}`;
          if (seen.has(key)) continue;
          seen.add(key);
          out.push({
            title,
            price: amount,
            url: new URL(href, location.href).toString(),
          });
        }
      }
      return out;
    }, marketplace.itemSelectors);

    domItems.forEach((item) => collected.push(item));
  } catch (error) {
    await page.close();
    return { status, listings: [], error: error instanceof Error ? error.message : String(error) };
  }

  await page.close();
  return { status, listings: collected };
}

/* ------------------------------------------------------------------ */
/* Fetch mode                                                          */
/* ------------------------------------------------------------------ */

async function scanWithFetch(marketplace, term) {
  const url = marketplace.url(term);
  try {
    const res = await fetch(url, { headers: headers(), redirect: 'follow' });
    const body = await res.text();
    if (!res.ok) return { status: res.status, listings: [] };
    return { status: res.status, listings: extractListingsFromHtml(body, res.url || url) };
  } catch (error) {
    return { status: 0, listings: [], error: error instanceof Error ? error.message : String(error) };
  }
}

/* ------------------------------------------------------------------ */
/* Push results                                                        */
/* ------------------------------------------------------------------ */

function preview(listings) {
  listings.slice(0, 10).forEach((l) =>
    console.log(`  ${l.marketplace.padEnd(10)} $${String(l.price).padStart(7)}  ${l.title.slice(0, 60)}`)
  );
}

async function postResults(listings, reports) {
  if (DRY_RUN) {
    console.log(`\nDry run — found ${listings.length} listings, nothing posted.`);
    preview(listings);
    return;
  }
  if (!INGEST_TOKEN) {
    console.log('\nNo ingest token — add --token YOUR_TOKEN or set CARDEDGE_INGEST_TOKEN.');
    preview(listings);
    return;
  }
  const res = await fetch(`${POST_URL.replace(/\/$/, '')}/api/ingest`, {
    method: 'POST',
    headers: { 'content-type': 'application/json', authorization: `Bearer ${INGEST_TOKEN}` },
    body: JSON.stringify({ listings, reports }),
  });
  if (!res.ok) throw new Error(`Ingest failed (${res.status}): ${await res.text()}`);
  console.log(`\nPushed ${listings.length} live listings to ${POST_URL}`);
  console.log('Open the app and pull down to refresh — they will be marked LIVE.');
}

/* ------------------------------------------------------------------ */
/* Main                                                                */
/* ------------------------------------------------------------------ */

async function main() {
  console.log('Card Edge local scanner — fetching over your home connection');
  console.log(`Posting to: ${POST_URL}\n`);

  const puppeteer = FORCE_FETCH ? null : await loadPuppeteer();
  let browser = null;
  if (puppeteer) {
    browser = await puppeteer.launch({
      headless: 'new',
      args: ['--no-sandbox', '--disable-blink-features=AutomationControlled'],
    });
    console.log('Mode: real browser (Chrome)');
  } else {
    console.log(
      FORCE_FETCH
        ? 'Mode: plain fetch'
        : 'Mode: plain fetch (install puppeteer for best results: npm install puppeteer)'
    );
  }

  if (TEST_ONLY) {
    for (const marketplace of MARKETPLACES) {
      const result = browser
        ? await scanInBrowser(browser, marketplace, QUERY || 'trading card')
        : await scanWithFetch(marketplace, QUERY || 'trading card');
      console.log(
        `  ${marketplace.name.padEnd(10)} HTTP ${result.status}  ${result.listings.length} listings visible`
      );
      await new Promise((r) => setTimeout(r, DELAY_MS));
    }
    if (browser) await browser.close();
    return;
  }

  const terms = QUERY ? [QUERY] : DEFAULT_TERMS;
  const all = [];
  const reports = [];

  for (const marketplace of MARKETPLACES) {
    for (const term of terms) {
      const result = browser
        ? await scanInBrowser(browser, marketplace, term)
        : await scanWithFetch(marketplace, term);
      if (result.status !== 200) {
        console.log(`  ${marketplace.name.padEnd(10)} ${result.status}  blocked`);
        reports.push({ marketplace: marketplace.id, status: result.status, found: 0 });
        await new Promise((r) => setTimeout(r, DELAY_MS));
        continue;
      }
      const listings = dedupe(result.listings.map((item) => normalize(marketplace.id, item, marketplace.url(term))));
      all.push(...listings);
      console.log(
        `  ${marketplace.name.padEnd(10)} 200   ${String(listings.length).padStart(3)} listings  "${term}"`
      );
      await new Promise((r) => setTimeout(r, DELAY_MS));
    }
  }

  if (browser) await browser.close();

  const unique = dedupe(all);
  console.log(`\nTotal: ${unique.length} unique live listings`);
  await postResults(unique, reports);
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : String(error));
  process.exit(1);
});
