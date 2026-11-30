import * as Sentry from '@sentry/node';
import { scrubBreadcrumb, scrubEvent } from './sentryScrub.js';

// Sentry has to start before Express, pg and http are loaded so it can instrument them, so the
// entry points (api/index.ts, src/server.ts) import this first and load the app afterwards.
// Without SENTRY_DSN it does nothing.
const dsn = process.env.SENTRY_DSN;

if (dsn) {
  const environment = process.env.VERCEL_ENV ?? process.env.NODE_ENV ?? 'development';
  Sentry.init({
    dsn,
    environment,
    tracesSampleRate: environment === 'production' ? 0.1 : 1,
    // No user identity, cookies, auth headers or HTTP bodies: requests carry passwords and tokens.
    dataCollection: {
      userInfo: false,
      cookies: false,
      httpBodies: [],
      httpHeaders: { request: { deny: ['authorization', 'cookie'] }, response: { deny: ['set-cookie'] } }
    },
    integrations: [Sentry.httpIntegration({ maxRequestBodySize: 'none' })],
    beforeSend: scrubEvent,
    beforeSendTransaction: scrubEvent,
    beforeBreadcrumb: scrubBreadcrumb
  });
}
