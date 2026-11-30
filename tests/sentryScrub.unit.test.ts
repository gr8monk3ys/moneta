import type { ErrorEvent } from '@sentry/node';
import { describe, expect, it } from 'vitest';
import { scrubEvent } from '../src/sentryScrub.js';

describe('scrubEvent', () => {
  it('drops request bodies, cookies and auth headers, and redacts secret-looking keys', () => {
    const event: ErrorEvent = {
      type: undefined,
      request: {
        url: 'https://api.example.com/api/auth/login',
        method: 'POST',
        data: { email: 'a@example.com', password: 'hunter2' },
        cookies: { session: 'abc' },
        headers: { Authorization: 'Bearer abc', cookie: 'session=abc', 'set-cookie': 'session=abc', 'user-agent': 'test' }
      },
      extra: { password: 'hunter2', attempt: 2, nested: { refreshToken: 'r', ok: true } },
      contexts: { auth: { clientSecret: 's', provider: 'apple' } }
    };

    const scrubbed = scrubEvent(event);

    expect(scrubbed.request?.data).toBeUndefined();
    expect(scrubbed.request?.cookies).toBeUndefined();
    expect(scrubbed.request?.headers).toEqual({ 'user-agent': 'test' });
    expect(scrubbed.extra).toEqual({ password: '[Filtered]', attempt: 2, nested: { refreshToken: '[Filtered]', ok: true } });
    expect(scrubbed.contexts).toEqual({ auth: { clientSecret: '[Filtered]', provider: 'apple' } });
    expect(JSON.stringify(scrubbed)).not.toContain('hunter2');
  });

  it('leaves an event without request data alone', () => {
    expect(scrubEvent({ type: undefined, message: 'hello' })).toEqual({ type: undefined, message: 'hello' });
  });
});
