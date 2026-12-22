import { Platform } from 'react-native';
import Constants from 'expo-constants';

/**
 * The origin of the Card Edge server.
 *
 * On the web build the app is served by that same server, so a relative URL is
 * enough. In the native build (Expo Go on a phone) there is no origin at all —
 * a relative `fetch('/api/scan')` throws and the app silently falls back to the
 * sample dataset. The server therefore has to be addressed by its full URL.
 *
 * The URL is never hardcoded: it is derived from the Expo config the server
 * serves in its manifest (`extra.expoClient.hostUri`), which is the host the
 * phone loaded the app from. A fallback keeps local development working.
 */
const FALLBACK_ORIGIN = 'https://card-edge.onrender.com';

function originFromExpoConfig(): string | null {
  try {
    const client = Constants.expoConfig as { hostUri?: string } | null;
    const hostUri = client?.hostUri?.trim();
    if (!hostUri) return null;
    // `hostUri` is `host:port` without a scheme.
    if (hostUri.startsWith('http://') || hostUri.startsWith('https://')) {
      return hostUri.replace(/\/+$/, '');
    }
    return `https://${hostUri.replace(/\/+$/, '')}`;
  } catch {
    return null;
  }
}

let cached: string | null = null;

export function apiOrigin(): string {
  if (cached) return cached;

  if (Platform.OS === 'web') {
    const fromWindow =
      typeof window !== 'undefined' && window.location?.origin
        ? window.location.origin
        : null;
    cached = fromWindow ?? FALLBACK_ORIGIN;
    return cached;
  }

  cached = originFromExpoConfig() ?? FALLBACK_ORIGIN;
  return cached;
}

/**
 * Builds an absolute URL for a server API path. Server API calls are the only
 * place that needs an absolute URL — everything else (deep links, marketplace
 * links) is already absolute or handled by the router.
 */
export function apiUrl(path: string, query?: Record<string, string | undefined>): string {
  const clean = path.startsWith('/') ? path : `/${path}`;
  const url = `${apiOrigin()}${clean}`;
  if (!query) return url;
  const params = new URLSearchParams();
  Object.entries(query).forEach(([key, value]) => {
    if (value !== undefined && value !== '') params.set(key, value);
  });
  const qs = params.toString();
  return qs ? `${url}?${qs}` : url;
}
