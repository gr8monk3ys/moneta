import type { Breadcrumb, Event } from '@sentry/node';

// What must never reach Sentry from this API: login passwords and refresh tokens travel in
// request bodies, sessions in cookies and the Authorization header, and reset codes or tokens
// can turn up in any logged or thrown string.
const SECRET_PATHS: Array<[RegExp, string]> = [[/\/tokens\/[^/?#\s"']+/g, '/tokens/[token]']];
const QUERY_ONLY_SECRET_KEY = /^(key|sig|signature)$/i;
const DROPPED_HEADERS = new Set(['authorization', 'cookie', 'set-cookie']);
// Masks otp, otpCode, verificationCode, reset_code, auth_code, refreshToken, ... but keeps status and error codes.
const SECRET_KEY = /token|password|secret|authorization|otp|code$/i;
const ALLOWED_KEY = /(status|error)[_.-]?code$/i;
const QUERY_PAIR = /(^|[?&\s])([^\s=&#?"']+)=([^&#\s"']*)/g;

const isSecretKey = (key: string) => SECRET_KEY.test(key) && !ALLOWED_KEY.test(key);
const isSecretParam = (key: string) => isSecretKey(key) || QUERY_ONLY_SECRET_KEY.test(key);

function decodeKey(key: string): string {
  try {
    return decodeURIComponent(key);
  } catch {
    return key;
  }
}

/** Any string (URL, transaction name, message, tag) with secret path segments and query values replaced. */
export function scrubString(value: string): string {
  let out = value;
  for (const [pattern, placeholder] of SECRET_PATHS) out = out.replace(pattern, placeholder);
  return out.replace(QUERY_PAIR, (pair: string, lead: string, key: string) =>
    isSecretParam(decodeKey(key)) ? `${lead}${key}=[Filtered]` : pair,
  );
}

/** Sentry sends request.query_string as a string, an object, or an array of [key, value] pairs. */
export function scrubQueryString(qs: unknown): unknown {
  if (typeof qs === 'string') return scrubString(qs);
  if (Array.isArray(qs)) {
    return qs.map((pair) =>
      Array.isArray(pair) && typeof pair[0] === 'string' && isSecretParam(pair[0]) ? [pair[0], '[Filtered]'] : pair,
    );
  }
  if (qs !== null && typeof qs === 'object') {
    return Object.fromEntries(Object.entries(qs).map(([key, value]) => [key, isSecretParam(key) ? '[Filtered]' : value]));
  }
  return qs;
}

/** Every string in the value scrubbed, and every value under a secret-looking key replaced. */
function scrubDeep(value: unknown): unknown {
  if (typeof value === 'string') return scrubString(value);
  if (Array.isArray(value)) return value.map(scrubDeep);
  if (value === null || typeof value !== 'object') return value;
  return Object.fromEntries(
    Object.entries(value).map(([key, inner]) => [key, isSecretKey(key) ? '[Filtered]' : scrubDeep(inner)]),
  );
}

/** `beforeSend` and `beforeSendTransaction`: no bodies, no console breadcrumbs, cookies or auth headers, and no secrets in any string. */
export function scrubEvent<T extends Event>(event: T): T {
  if (event.request) {
    const request = { ...event.request };
    delete request.data;
    delete request.cookies;
    if (request.query_string !== undefined) {
      request.query_string = scrubQueryString(request.query_string) as typeof request.query_string;
    }
    if (request.headers) {
      request.headers = Object.fromEntries(
        Object.entries(request.headers).filter(([name]) => !DROPPED_HEADERS.has(name.toLowerCase())),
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
