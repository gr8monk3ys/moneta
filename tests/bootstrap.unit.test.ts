import request from 'supertest';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { bootstrapFromEnv } from '../src/bootstrap.js';

const hits = new Map<string, number>();

// Just enough of Redis for rate-limit-redis: load a script, then count hits per key.
vi.mock('redis', () => ({
  createClient: () => ({
    on: () => undefined,
    connect: async () => undefined,
    quit: async () => undefined,
    sendCommand: async ([command, , , key]: string[]) => {
      if (command !== 'EVALSHA' || !key) {
        return 'script-sha';
      }
      hits.set(key, (hits.get(key) ?? 0) + 1);
      return [hits.get(key), 60_000];
    }
  })
}));

describe('rate limits on Redis', () => {
  afterEach(() => {
    vi.unstubAllEnvs();
    hits.clear();
  });

  it('does not count ordinary API traffic against the sign-in limit', async () => {
    vi.stubEnv('NODE_ENV', 'development');
    vi.stubEnv('DATABASE_URL', '');
    vi.stubEnv('SMTP_HOST', '');
    vi.stubEnv('RATE_LIMIT_REDIS_URL', 'redis://stub');
    const { app, close } = await bootstrapFromEnv();

    for (let i = 0; i < 25; i += 1) {
      await request(app).get('/api/progress/someone');
    }
    const login = await request(app).post('/api/auth/login').send({ email: 'a@example.com', password: 'password123' });
    expect(login.status).toBe(401);
    expect(login.body.error).toBe('Invalid credentials');
    await close();
  });

  it('answers a rate-limited request with the JSON error the app can show', async () => {
    vi.stubEnv('NODE_ENV', 'development');
    vi.stubEnv('DATABASE_URL', '');
    vi.stubEnv('SMTP_HOST', '');
    vi.stubEnv('RATE_LIMIT_REDIS_URL', '');
    const { app, close } = await bootstrapFromEnv();

    let response = await request(app).post('/api/auth/logout').send({});
    for (let i = 0; i < 20; i += 1) {
      response = await request(app).post('/api/auth/logout').send({});
    }
    expect(response.status).toBe(429);
    expect(response.body).toEqual({ error: 'Too many requests. Please try again later.' });
    await close();
  });
});
