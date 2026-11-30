import type { Event } from '@sentry/node';

// What must never reach Sentry from this API: login passwords and refresh tokens travel in
// request bodies, sessions in cookies and the Authorization header.
const DROPPED_HEADERS = new Set(['authorization', 'cookie', 'set-cookie']);
const SECRET_KEY = /token|password|secret|authorization/i;

function redact(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(redact);
  if (value === null || typeof value !== 'object') return value;
  return Object.fromEntries(
    Object.entries(value).map(([key, inner]) => [key, SECRET_KEY.test(key) ? '[Filtered]' : redact(inner)])
  );
}

/** Used as both `beforeSend` and `beforeSendTransaction`. */
export function scrubEvent<T extends Event>(event: T): T {
  if (event.request) {
    delete event.request.data;
    delete event.request.cookies;
    const headers = event.request.headers;
    if (headers) {
      for (const name of Object.keys(headers)) {
        if (DROPPED_HEADERS.has(name.toLowerCase())) delete headers[name];
      }
    }
  }
  if (event.extra) event.extra = redact(event.extra) as Event['extra'];
  if (event.contexts) event.contexts = redact(event.contexts) as Event['contexts'];
  return event;
}
