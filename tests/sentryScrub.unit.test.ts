import type { Breadcrumb, Event } from '@sentry/node';
import { describe, expect, it } from 'vitest';
import { scrubBreadcrumb, scrubEvent } from '../src/sentryScrub.js';

const TOKEN = 's3cr3t-tok';

describe('scrubEvent', () => {
  it('drops request bodies, cookies and auth headers, and redacts secret-looking keys', () => {
    const event: Event = {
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

    expect(scrubbed.request).toEqual({ url: 'https://api.example.com/api/auth/login', method: 'POST', headers: { 'user-agent': 'test' } });
    expect(scrubbed.extra).toEqual({ password: '[Filtered]', attempt: 2, nested: { refreshToken: '[Filtered]', ok: true } });
    expect(scrubbed.contexts).toEqual({ auth: { clientSecret: '[Filtered]', provider: 'apple' } });
    expect(JSON.stringify(scrubbed)).not.toContain('hunter2');
  });

  it('scrubs secret paths and params out of every string: url, transaction, spans, trace data, messages, exceptions, tags, breadcrumbs', () => {
    const event = {
      type: 'transaction',
      message: `failed for /tokens/${TOKEN}`,
      transaction: `GET /tokens/${TOKEN}`,
      request: { url: `https://api.example.com/tokens/${TOKEN}?code=${TOKEN}` },
      tags: { path: `/tokens/${TOKEN}` },
      exception: { values: [{ type: 'Error', value: `bad reset code=${TOKEN}` }] },
      spans: [{ span_id: '1', trace_id: '2', start_timestamp: 0, description: `GET /tokens/${TOKEN}`, data: { 'url.full': `https://x/tokens/${TOKEN}`, 'http.url': `/tokens/${TOKEN}`, 'http.target': `/a?token=${TOKEN}` } }],
      contexts: { trace: { trace_id: '2', span_id: '1', data: { 'url.full': `/tokens/${TOKEN}` } } },
      breadcrumbs: [
        { category: 'console', message: `reset code ${TOKEN}` },
        { category: 'http', data: { url: `https://x/tokens/${TOKEN}` }, message: `/tokens/${TOKEN}` }
      ]
    } as unknown as Event;

    const scrubbed = scrubEvent(event);

    expect(JSON.stringify(scrubbed)).not.toContain(TOKEN);
    expect(scrubbed.transaction).toBe('GET /tokens/[token]');
    expect(scrubbed.request?.url).toBe('https://api.example.com/tokens/[token]?code=[Filtered]');
    expect(scrubbed.breadcrumbs).toHaveLength(1);
  });

  it('leaves an event without secrets alone', () => {
    expect(scrubEvent({ message: 'hello', tags: { route: '/api/learn/today/:userId' } })).toEqual({ message: 'hello', tags: { route: '/api/learn/today/:userId' } });
  });
});

describe('scrubBreadcrumb', () => {
  it('drops console breadcrumbs and scrubs URLs in the rest', () => {
    expect(scrubBreadcrumb({ category: 'console', message: `code ${TOKEN}` })).toBeNull();
    const http: Breadcrumb = { category: 'http', data: { url: `https://x/a?token=${TOKEN}`, method: 'GET' } };
    expect(JSON.stringify(scrubBreadcrumb(http))).not.toContain(TOKEN);
  });
});

describe('request.query_string', () => {
  it('filters secret values in string, object and [key, value] pair forms', () => {
    const scrub = (query_string: unknown) =>
      scrubEvent({ request: { url: 'https://x/a', query_string } } as unknown as Event).request?.query_string;
    expect(scrub('code=abc&tab=1&sig=zz')).toBe('code=[Filtered]&tab=1&sig=[Filtered]');
    expect(scrub({ code: 'abc', tab: '1', key: 'k' })).toEqual({ code: '[Filtered]', tab: '1', key: '[Filtered]' });
    expect(scrub([['code', 'abc'], ['tab', '1'], ['signature', 's']])).toEqual([['code', '[Filtered]'], ['tab', '1'], ['signature', '[Filtered]']]);
  });
});
