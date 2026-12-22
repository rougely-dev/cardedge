import { Alert, Linking, Platform } from 'react-native';
import * as WebBrowser from 'expo-web-browser';

/**
 * Opens a marketplace listing on the phone.
 *
 * `Linking.openURL` alone is unreliable here: some marketplace URLs are
 * rejected outright (unusual characters, `utm` style query strings, redirect
 * URLs), and a silent failure leaves the user tapping a dead button. This
 * helper validates the URL first, opens it in an in-app browser tab (which
 * survives the anti-bot checks that reject a plain app handoff) and falls back
 * to the system browser when the in-app browser is unavailable.
 */
export async function openExternalUrl(url: string, title = 'Open listing'): Promise<boolean> {
  const clean = url?.trim();
  if (!clean) {
    Alert.alert('Link unavailable', 'This listing has no link yet. Run a fresh scan and try again.');
    return false;
  }

  let parsed: URL;
  try {
    parsed = new URL(clean);
  } catch {
    Alert.alert(
      'Link unavailable',
      'This listing link is malformed, so it could not be opened. Run a fresh scan and try again.'
    );
    return false;
  }

  if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
    Alert.alert('Link unavailable', 'Only web links can be opened.');
    return false;
  }

  // On the web build a new tab is the correct behaviour; the in-app browser
  // module has no meaning there.
  if (Platform.OS === 'web') {
    try {
      window.open(parsed.toString(), '_blank', 'noopener,noreferrer');
      return true;
    } catch {
      window.location.href = parsed.toString();
      return true;
    }
  }

  try {
    await WebBrowser.openBrowserAsync(parsed.toString(), {
      presentationStyle: WebBrowser.WebBrowserPresentationStyle.PAGE_SHEET,
      enableBarCollapsing: true,
      toolbarColor: '#2FE07A',
    });
    return true;
  } catch {
    try {
      await Linking.openURL(parsed.toString());
      return true;
    } catch {
      Alert.alert(
        'Could not open link',
        `Your phone would not open ${parsed.hostname}. Copy the link and paste it into your browser instead.`
      );
      return false;
    }
  }
}

/**
 * Opens a marketplace search for a specific card. Used by the sample-dataset
 * entries, where there is no individual listing to link to yet.
 */
export async function openSearchUrl(url: string): Promise<boolean> {
  return openExternalUrl(url, 'Search marketplace');
}
