/*
 * One place that decides whether an address coming from data may become a
 * link. Only https: addresses pass, optionally restricted to a list of hosts;
 * anything else (javascript:, data:, http:, relative or malformed input)
 * returns the fallback. Data jobs use it when writing snapshots and the pages
 * use it again at render time, so a stale or tampered snapshot cannot inject a
 * script URL.
 */

export const SAFETY_GATE_FALLBACK = 'https://ec.europa.eu/safety-gate-alerts/screen/search';
export const EU_RECALL_HOSTS = ['ec.europa.eu'];

export interface SafeHrefOptions {
  hosts?: string[];
  allowHttp?: boolean;
}

export function parseSafeUrl(raw: unknown, options: SafeHrefOptions = {}): string | null {
  if (typeof raw !== 'string') return null;
  let url: URL;
  try {
    url = new URL(raw.trim());
  } catch {
    return null;
  }
  const schemeOk =
    url.protocol === 'https:' || (options.allowHttp === true && url.protocol === 'http:');
  if (!schemeOk || url.username || url.password) return null;
  if (options.hosts && !options.hosts.includes(url.hostname)) return null;
  return url.toString();
}

export function safeHref(raw: unknown, fallback = '#', options: SafeHrefOptions = {}): string {
  return parseSafeUrl(raw, options) ?? fallback;
}
