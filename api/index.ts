import type { IncomingMessage, ServerResponse } from 'node:http';
import '../src/instrument.js';
import * as Sentry from '@sentry/node';
import type { BootstrappedApp } from '../src/bootstrap.js';
import { logError } from '../src/logger.js';

// One bootstrap per instance, shared across invocations. Migrations run inside
// bootstrapFromEnv under a Postgres advisory lock, so parallel cold starts
// serialize instead of racing. A failed bootstrap is not cached — the next
// invocation retries instead of pinning the instance to a dead app.
let bootstrapped: Promise<BootstrappedApp> | undefined;

export default async function handler(req: IncomingMessage, res: ServerResponse): Promise<void> {
  // Imported here, after src/instrument.js has run, so Sentry instruments Express and pg.
  bootstrapped ??= import('../src/bootstrap.js').then(({ bootstrapFromEnv }) => bootstrapFromEnv()).catch((error: unknown) => {
    bootstrapped = undefined;
    throw error;
  });

  let ready: BootstrappedApp;
  try {
    ready = await bootstrapped;
  } catch (error) {
    // Usually a missing or weak setting. The log says which; the visitor gets a plain answer, not a crash page.
    Sentry.captureException(error);
    logError({ message: 'Failed to start Moneta API', error: error instanceof Error ? error.message : 'unknown' });
    res.writeHead(503, { 'content-type': 'application/json', 'retry-after': '60' });
    res.end(JSON.stringify({ error: 'Moneta is temporarily unavailable. Please try again soon.' }));
    return;
  }

  ready.app(req, res);
}
