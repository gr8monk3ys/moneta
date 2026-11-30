import { afterEach, describe, expect, it, vi } from 'vitest';
import { createEmailService } from '../src/email.js';

describe('console email service (no SMTP, not production)', () => {
  afterEach(() => vi.restoreAllMocks());

  it('logs that a reset email was sent without the reset code', async () => {
    vi.stubEnv('SMTP_HOST', '');
    const log = vi.spyOn(console, 'log').mockImplementation(() => {});
    const service = createEmailService({ nodeEnv: 'development' });

    await service.sendPasswordResetCode({ to: 'a@example.com', code: '918273', expiresAt: '2026-01-01T00:00:00.000Z' });

    const output = log.mock.calls.map((args) => args.join(' ')).join('\n');
    expect(output).toContain('password_reset_email');
    expect(output).not.toContain('918273');
    vi.unstubAllEnvs();
  });
});
