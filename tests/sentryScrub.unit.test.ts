import type { Breadcrumb, Event } from '@sentry/node';
import { describe, expect, it } from 'vitest';
import { scrubBreadcrumb, scrubEvent, scrubString } from '../src/sentryScrub.js';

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

describe('secret keys and query values', () => {
  it('masks otpCode, verificationCode and reset_code but keeps status_code and error_code', () => {
    const scrubbed = scrubEvent(({
      extra: { otpCode: '1', verificationCode: '2', reset_code: '3', status_code: 500, error_code: 'E42' },
      contexts: { response: { status_code: 502 } },
    } as unknown as Event));
    expect(scrubbed.extra).toEqual({ otpCode: '[Filtered]', verificationCode: '[Filtered]', reset_code: '[Filtered]', status_code: 500, error_code: 'E42' });
    expect(scrubbed.contexts).toEqual({ response: { status_code: 502 } });
  });

  it('filters secret query values in request.url, breadcrumbs, span URLs and the transaction name', () => {
    const SECRET = 'q-s3cr3t';
    const scrubbed = scrubEvent(({
      transaction: `GET /verify?otpCode=${SECRET}&tab=1`,
      request: { url: `https://x.test/verify?verificationCode=${SECRET}&tab=1` },
      breadcrumbs: [
        { category: 'navigation', data: { from: `/a?reset_code=${SECRET}`, to: `/b?sig=${SECRET}` } },
        { category: 'fetch', data: { url: `https://api.test/x?access_token=${SECRET}&page=2` } },
      ],
      spans: [{ data: { 'url.full': `https://api.test/x?key=${SECRET}`, 'http.url': `/x?password=${SECRET}` } }],
    } as unknown as Event));
    expect(JSON.stringify(scrubbed)).not.toContain(SECRET);
    expect(scrubbed.request?.url).toBe('https://x.test/verify?verificationCode=[Filtered]&tab=1');
    expect(scrubbed.transaction).toBe('GET /verify?otpCode=[Filtered]&tab=1');
  });
});

describe('status and error codes', () => {
  it('exempts them from the code rule only', () => {
    const extra = {
      token_error_code: 't',
      otp_status_code: 'o',
      password_errorCode: 'p',
      status_code: 500,
      'http.response.status_code': 502,
      errorCode: 'E42',
    };
    expect(scrubEvent(({ extra } as unknown as Event)).extra).toEqual({
      token_error_code: '[Filtered]',
      otp_status_code: '[Filtered]',
      password_errorCode: '[Filtered]',
      status_code: 500,
      'http.response.status_code': 502,
      errorCode: 'E42',
    });
  });
});

describe('nested query pairs', () => {
  it('finds a secret pair nested in a kept value, raw or encoded', () => {
    for (const url of ['/login?next=/reset?token=S3CR3T', '/login?next=%2Freset%3Ftoken%3DS3CR3T', 'a=b=token=S3CR3T']) {
      expect(scrubString(url)).not.toContain('S3CR3T');
    }
    expect(scrubString('/login?next=/reset?token=S3CR3T')).toBe('/login?next=/reset?token=[Filtered]');
    expect(scrubString('/login?next=%2Fdecks%3Ftab%3D1')).toBe('/login?next=%2Fdecks%3Ftab%3D1');
  });
});

describe('secret query values', () => {
  it('are masked whole, = and ? included', () => {
    expect(scrubString('token=ab=cd')).toBe('token=[Filtered]');
    expect(scrubString('token=ab?x=1')).toBe('token=[Filtered]');
    expect(scrubString('code=a=b&next=ok')).toBe('code=[Filtered]&next=ok');
    expect(scrubString('/cb?code=a=b&next=ok#top')).toBe('/cb?code=[Filtered]&next=ok#top');
  });
});

describe('scrubber limits', () => {
  it('handles a 10,000-deep chain of pairs without throwing or leaking', () => {
    for (const deep of ['a='.repeat(10_000) + 'token=S3CR3T', 'a='.repeat(3_000) + 'token=S3CR3T']) {
      expect(() => scrubString(deep)).not.toThrow();
      expect(scrubString(deep)).not.toContain('S3CR3T');
    }
  });

  it('checks a value with a plain nested pair for an encoded secret too', () => {
    expect(scrubString('next=/x?a=1%26token%3DS3CR3T')).not.toContain('S3CR3T');
  });

  it('sends a fully redacted minimal event when scrubbing throws', () => {
    const event = ({
      message: 'failed for S3CR3T',
      environment: 'production',
      release: '1.0.0',
      platform: 'javascript',
      exception: { values: [{ type: 'TypeError', value: 'S3CR3T' }] },
    } as Event);
    Object.defineProperty(event, 'extra', {
      enumerable: true,
      get() {
        throw new Error('unreadable');
      },
    });
    const scrubbed = scrubEvent(event);
    expect(JSON.stringify(scrubbed)).not.toContain('S3CR3T');
    expect(scrubbed).toMatchObject({
      environment: 'production',
      release: '1.0.0',
      platform: 'javascript',
      exception: { values: [{ type: 'TypeError', value: '[Filtered]' }] },
    });
    expect(scrubbed.extra).toBeUndefined();
  });
});

describe('malformed escapes and truncation', () => {
  it('still finds an encoded secret next to a malformed escape', () => {
    expect(scrubString('next=%2Freset%3Ftoken%3DS3CR3T%E0')).not.toContain('S3CR3T');
    expect(scrubString('/login?next=%2Freset%3Ftoken%3DS3CR3T%E0&tab=1')).toBe('/login?next=[Filtered]&tab=1');
  });

  it('does not leak when the 8 KB cut lands inside an escape', () => {
    const pair = 'next=%2Freset%3Ftoken%3DS3CR3T';
    for (let shift = 0; shift < pair.length; shift++) {
      const long = 'x'.repeat(8192 - shift) + '&' + pair + '&' + 'y'.repeat(100);
      const scrubbed = scrubString(long);
      expect(scrubbed).not.toContain('S3CR3T');
      expect(scrubbed).not.toMatch(/%[0-9a-f]?…\[truncated\]$/i);
    }
  });
});

describe('truncation', () => {
  it('cuts the scrubbed string before an escape it would split', () => {
    expect(scrubString('x'.repeat(8191) + '%2Fabc')).toBe('x'.repeat(8191) + '…[truncated]');
    expect(scrubString('x'.repeat(8190) + '%2Fabc')).toBe('x'.repeat(8190) + '…[truncated]');
    expect(scrubString('x'.repeat(8189) + '%2Fabc')).toBe('x'.repeat(8189) + '%2F…[truncated]');
  });
});
