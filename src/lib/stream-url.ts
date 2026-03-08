import type { Channel } from "./types";

const PROXY_PREFIX = "/api/proxy?url=";

export function getStreamUrl(channel: Channel, useProxy: boolean): string {
  if (useProxy || channel.needsProxy || channel.httpOnly) {
    return PROXY_PREFIX + encodeURIComponent(channel.streamUrl);
  }
  return channel.streamUrl;
}

export function getProxiedUrl(url: string): string {
  return PROXY_PREFIX + encodeURIComponent(url);
}

export function getFallbackUrls(channel: Channel): string[] {
  return channel.fallbackUrls.map(
    (url) => PROXY_PREFIX + encodeURIComponent(url)
  );
}
