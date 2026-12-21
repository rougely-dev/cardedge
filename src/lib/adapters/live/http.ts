/**
 * HTTP layer for marketplace connectors.
 *
 * Consumer marketplaces (Mercari, Depop, Poshmark, Vinted, OfferUp, Whatnot,
 * Facebook Marketplace, Etsy storefronts) sit behind Cloudflare/Akamai and
 * return 403 to any request from a cloud datacenter IP — including Render's
 * free tier. To reach them we send the request through a scraping proxy with
 * residential IPs.
 *
 * Supported proxy providers (set whichever one you have in the environment):
 *   NOVADA_API_KEY + NOVADA_PROXY_URL  — residential proxy endpoint
 *   SCRAPINGBEE_API_KEY               — ScrapingBee render/proxy API
 *
 * With no proxy configured the connectors return a clear error and the app
 * falls back to the bundled sample dataset.
 */

export const BROWSER_UA =
  'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36';

export interface ProxyConfig {
  provider: 'novada' | 'scrapingbee' | 'none';
  apiKey?: string;
  proxyUrl?: string;
}

export function proxyConfigFromEnv(env: Record<string, string | undefined> = process.env as never): ProxyConfig {
  const novadaKey = env.NOVADA_API_KEY?.trim();
  const novadaProxy = env.NOVADA_PROXY_URL?.trim();
  if (novadaKey && novadaProxy) return { provider: 'novada', apiKey: novadaKey, proxyUrl: novadaProxy };

  const beeKey = env.SCRAPINGBEE_API_KEY?.trim();
  if (beeKey) return { provider: 'scrapingbee', apiKey: beeKey };

  return { provider: 'none' };
}

export interface FetchOptions {
  headers?: Record<string, string>;
  /** ScrapingBee renders the page in a real browser before returning it. */
  render?: boolean;
  timeoutMs?: number;
}

/**
 * Fetches a marketplace URL, transparently routing through the configured
 * proxy. Returns the raw HTML for the caller to parse.
 */
export async function fetchMarketplaceHtml(url: string, options: FetchOptions = {}): Promise<string> {
  const config = proxyConfigFromEnv();
  const timeoutMs = options.timeoutMs ?? 20000;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  const headers: Record<string, string> = {
    'user-agent': BROWSER_UA,
    accept: 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
    'accept-language': 'en-US,en;q=0.9',
    ...(options.headers ?? {}),
  };

  try {
    if (config.provider === 'scrapingbee') {
      const params = new URLSearchParams({ api_key: config.apiKey!, url, output: 'html' });
      if (options.render !== false) params.set('render_js', 'true');
      const res = await fetch(`https://app.scrapingbee.com/api/v1/?${params.toString()}`, {
        headers: { 'user-agent': BROWSER_UA },
        signal: controller.signal,
      });
      if (!res.ok) throw new Error(`ScrapingBee returned ${res.status}`);
      return await res.text();
    }

    if (config.provider === 'novada') {
      const target = new URL(url);
      const proxy = new URL(config.proxyUrl!);
      target.username = proxy.username;
      target.password = proxy.password;
      if (config.apiKey) {
        target.searchParams.set('api_key', config.apiKey);
      }
      const res = await fetch(target.toString(), { headers, signal: controller.signal });
      if (!res.ok) throw new Error(`Proxy returned ${res.status}`);
      return await res.text();
    }

    const res = await fetch(url, { headers, signal: controller.signal });
    if (!res.ok) throw new Error(`Direct request returned ${res.status}`);
    return await res.text();
  } finally {
    clearTimeout(timer);
  }
}

export function isProxyConfigured(): boolean {
  return proxyConfigFromEnv().provider !== 'none';
}
