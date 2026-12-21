import React from 'react';

/**
 * Web fallback: the browser has no WebView, so peer-to-peer marketplaces are
 * reached through the server (or the local scanner) instead of the device.
 */
export default function DeviceScanHost() {
  return null;
}
