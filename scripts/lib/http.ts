/*
 * One polite HTTP client for every data job.
 *
 * It sends a descriptive User-Agent so publishers and agencies can see who is
 * calling and where the code lives, gives up after a timeout, retries a failed
 * request twice with a growing pause, and never retries a 4xx answer, since
 * asking again would not change it.
 */

export const USER_AGENT = 'Revline/1.0 (+https://github.com/dawidolko/Revline-Platform-Nuxt)';

export interface FetchOptions {
  headers?: Record<string, string>;
  timeoutMs?: number;
  retries?: number;
}

export function pause(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export async function politeFetch(url: string, options: FetchOptions = {}): Promise<Response> {
  const { headers = {}, timeoutMs = 30_000, retries = 2 } = options;
  let lastError: unknown = null;
  for (let attempt = 0; attempt <= retries; attempt += 1) {
    try {
      const response = await fetch(url, {
        headers: { 'User-Agent': USER_AGENT, ...headers },
        signal: AbortSignal.timeout(timeoutMs),
        redirect: 'follow',
      });
      if (response.ok || response.status === 304 || response.status < 500) return response;
      lastError = new Error(`HTTP ${response.status}`);
    } catch (error) {
      lastError = error;
    }
    if (attempt < retries) await pause(2_000 * (attempt + 1));
  }
  throw lastError instanceof Error ? lastError : new Error(String(lastError));
}
