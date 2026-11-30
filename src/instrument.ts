import * as Sentry from '@sentry/node';

// Sentry has to start before Express, pg and http are loaded so it can instrument them, so the
// entry points (api/index.ts, src/server.ts) import this first and load the app afterwards.
// Without SENTRY_DSN it does nothing.
const dsn = process.env.SENTRY_DSN;

if (dsn) {
  const environment = process.env.VERCEL_ENV ?? process.env.NODE_ENV ?? 'development';
  Sentry.init({ dsn, environment, tracesSampleRate: environment === 'production' ? 0.1 : 1 });
}
