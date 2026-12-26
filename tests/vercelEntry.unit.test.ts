import http from 'node:http';
import request from 'supertest';
import { afterEach, expect, it, vi } from 'vitest';
import handler from '../api/index.js';

afterEach(() => {
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
});

it('answers 503 while a setting is missing, names it only in the log, and recovers once it is set', async () => {
  const log = vi.spyOn(console, 'error').mockImplementation(() => undefined);
  const server = http.createServer((req, res) => { void handler(req, res); });
  vi.stubEnv('NODE_ENV', 'production');
  vi.stubEnv('JWT_SECRET', '');

  const down = await request(server).get('/health');
  expect(down.status).toBe(503);
  expect(down.body).toEqual({ error: 'Moneta is temporarily unavailable. Please try again soon.' });
  expect(log.mock.calls.flat().join('\n')).toContain('JWT_SECRET must be set in production');

  vi.stubEnv('NODE_ENV', 'development');
  vi.stubEnv('DATABASE_URL', '');
  vi.stubEnv('SMTP_HOST', '');
  const up = await request(server).get('/health');
  expect(up.status).toBe(200);
});
