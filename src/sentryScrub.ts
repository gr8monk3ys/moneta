import type { Breadcrumb, Event } from '@sentry/node';

// What must never reach Sentry from this API: login passwords and refresh tokens travel in
// request bodies, sessions in cookies and the Authorization header, and reset codes or tokens
// can turn up in any logged or thrown string.
const DROPPED_HEADERS = new Set(['authorization', 'cookie', 'set-cookie']);
const SECRET_KEY = /token|password|secret|authorization|^code$|^otp$/i;
const SECRET_PATHS: Array<[RegExp, string]> = [[/\/tokens\/[^/?#\s"']+/g, '/tokens/[token]']];
const SECRET_PARAM = /(^|[?&\s])(token|code|otp|refresh_token|access_token)=[^&#\s"']*/gi;

/** Any string (URL, transaction name, message) with secret path segments and query values replaced. */
export function scrubString(value: string): string {
  let out = value;
  for (const [pattern, placeholder] of SECRET_PATHS) out = out.replace(pattern, placeholder);
  return out.replace(SECRET_PARAM, '$1$2=[Filtered]');
}

/** Every string in the value scrubbed, and every value under a secret-looking key replaced. */
function scrubDeep(value: unknown): unknown {
  if (typeof value === 'string') return scrubString(value);
  if (Array.isArray(value)) return value.map(scrubDeep);
  if (value === null || typeof value !== 'object') return value;
  return Object.fromEntries(
    Object.entries(value).map(([key, inner]) => [key, SECRET_KEY.test(key) ? '[Filtered]' : scrubDeep(inner)])
  );
}

// Sentry sends request.query_string as a string, an object, or an array of [key, value] pairs.
const QUERY_SECRET_KEY = /^(token|code|otp|refresh_token|access_token|secret|password|key|sig|signature)$/i;

function scrubQueryPairs(pairs: unknown[]): unknown[] {
  return pairs.map((pair) =>
    Array.isArray(pair) && typeof pair[0] === 'string' && QUERY_SECRET_KEY.test(pair[0]) ? [pair[0], '[Filtered]'] : pair
  );
}

export function scrubQueryString(qs: unknown): unknown {
  if (typeof qs === 'string') {
    const pairs = scrubQueryPairs(qs.split('&').map((pair) => pair.split('=')))
      .map((pair) => (pair as string[]).join('='))
      .join('&');
    return scrubString(pairs);
  }
  if (Array.isArray(qs)) return scrubQueryPairs(qs);
  if (qs !== null && typeof qs === 'object') {
    return Object.fromEntries(Object.entries(qs).map(([key, value]) => [key, QUERY_SECRET_KEY.test(key) ? '[Filtered]' : value]));
  }
  return qs;
}

/** Used as both `beforeSend` and `beforeSendTransaction`. */
export function scrubEvent<T extends Event>(event: T): T {
  if (event.request) {
    const request = { ...event.request };
    delete request.data;
    delete request.cookies;
    if (request.query_string !== undefined) request.query_string = scrubQueryString(request.query_string) as typeof request.query_string;
    if (request.headers) {
      request.headers = Object.fromEntries(
        Object.entries(request.headers).filter(([name]) => !DROPPED_HEADERS.has(name.toLowerCase()))
      );
    }
    event.request = request;
  }
  if (event.breadcrumbs) {
    event.breadcrumbs = event.breadcrumbs.filter((breadcrumb) => breadcrumb.category !== 'console');
  }
  return scrubDeep(event) as T;
}

/** `beforeBreadcrumb`: console breadcrumbs carry whatever was logged, so they are dropped. */
export function scrubBreadcrumb(breadcrumb: Breadcrumb): Breadcrumb | null {
  if (breadcrumb.category === 'console') return null;
  return scrubDeep(breadcrumb) as Breadcrumb;
}
