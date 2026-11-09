const USER_AGENT = 'guess-the-population-data/1.0';

export const sleep = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

/** Wikimedia rate-limits bursts with 429; it asks clients to wait for Retry-After. */
export async function get(url: string, init: RequestInit = {}): Promise<Response> {
  for (let attempt = 1; ; attempt++) {
    const response = await fetch(url, { ...init, headers: { 'User-Agent': USER_AGENT, ...init.headers } });
    if (response.ok)
      return response;
    if ((response.status === 429 || response.status === 503) && attempt < 6) {
      const retryAfter = Number(response.headers.get('Retry-After'));
      await sleep((Number.isFinite(retryAfter) && retryAfter > 0 ? retryAfter : 2 ** attempt) * 1000);
      continue;
    }
    throw new Error(`${response.status} ${response.statusText} for ${url}`);
  }
}
