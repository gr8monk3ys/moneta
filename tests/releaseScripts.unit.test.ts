import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';

let tempDir: string;

beforeEach(() => {
  tempDir = fs.mkdtempSync(path.join(os.tmpdir(), 'moneta-scripts-'));
});

afterEach(() => {
  fs.rmSync(tempDir, { recursive: true, force: true });
});

function run(script: string, env: Record<string, string>) {
  const result = spawnSync('bash', [path.resolve('scripts', script)], {
    encoding: 'utf8',
    env: { PATH: `${tempDir}:${process.env.PATH ?? ''}`, HOME: tempDir, ...env }
  });
  return { status: result.status, stdout: result.stdout, stderr: result.stderr };
}

const stagingEnv = {
  DATABASE_URL: 'postgres://staging',
  JWT_SECRET: 'a'.repeat(32),
  JWT_REFRESH_SECRET: 'b'.repeat(32),
  METRICS_TOKEN: 'c'.repeat(24),
  CORS_ORIGINS: 'https://staging.moneta.test',
  DEPLOY_HOST: 'host',
  DEPLOY_USER: 'user',
  DEPLOY_PATH: '/srv/moneta',
  DEPLOY_KNOWN_HOSTS: 'host ssh-ed25519 key',
  HEALTHCHECK_URL: 'https://staging.moneta.test'
};

describe('staging-configured.sh', () => {
  it('reports staging as not configured, without failing, when no setting exists', () => {
    const result = run('staging-configured.sh', {});
    expect(result.status).toBe(0);
    expect(result.stdout).toContain('configured=false');
  });

  it('fails and names what is missing when staging is half configured', () => {
    const result = run('staging-configured.sh', { ...stagingEnv, DEPLOY_HOST: '', HEALTHCHECK_URL: '' });
    expect(result.status).toBe(1);
    expect(result.stderr).toContain('- DEPLOY_HOST');
    expect(result.stderr).toContain('- HEALTHCHECK_URL');
    expect(result.stderr).not.toContain('- DEPLOY_USER');
  });

  it('reports staging as configured when every setting exists', () => {
    const result = run('staging-configured.sh', stagingEnv);
    expect(result.status).toBe(0);
    expect(result.stdout).toContain('configured=true');
  });
});

describe('rollback.sh', () => {
  const deployPath = () => path.join(tempDir, 'srv');

  beforeEach(() => {
    // Stand-ins for the remote host: ssh runs the remote script here, sudo does nothing.
    fs.writeFileSync(path.join(tempDir, 'ssh'), '#!/usr/bin/env bash\nwhile [[ "$1" != bash ]]; do shift; done\nexec "$@"\n', { mode: 0o755 });
    fs.writeFileSync(path.join(tempDir, 'sudo'), '#!/usr/bin/env bash\nexit 0\n', { mode: 0o755 });
    for (const release of ['old', 'new']) {
      fs.mkdirSync(path.join(deployPath(), 'releases', release), { recursive: true });
    }
    fs.symlinkSync(path.join(deployPath(), 'releases', 'new'), path.join(deployPath(), 'current'));
    fs.symlinkSync(path.join(deployPath(), 'releases', 'old'), path.join(deployPath(), 'previous'));
  });

  const rollback = (releaseId?: string) => run('rollback.sh', {
    DEPLOY_HOST: 'host',
    DEPLOY_USER: 'user',
    DEPLOY_PATH: deployPath(),
    DEPLOY_KNOWN_HOSTS: 'host ssh-ed25519 key',
    ...(releaseId ? { RELEASE_ID: releaseId } : {})
  });
  const current = () => path.basename(fs.readlinkSync(path.join(deployPath(), 'current')));

  it('swaps back to the previous release', () => {
    expect(rollback().status).toBe(0);
    expect(current()).toBe('old');
  });

  it('rolls back the failed release it was given when that release is live', () => {
    expect(rollback('new').status).toBe(0);
    expect(current()).toBe('old');
  });

  it('leaves the live release alone when the failed release never went live', () => {
    const result = rollback('never-activated');
    expect(result.status).toBe(0);
    expect(result.stdout).toContain('nothing to roll back');
    expect(current()).toBe('new');
  });
});

describe('production-readiness-check.sh', () => {
  const productionEnv = {
    NODE_ENV: 'production',
    DATABASE_URL: 'postgres://production',
    JWT_SECRET: 'a'.repeat(32),
    JWT_REFRESH_SECRET: 'b'.repeat(32),
    METRICS_TOKEN: 'c'.repeat(24),
    CORS_ORIGINS: 'https://moneta.test',
    BILLING_WEBHOOK_SECRET: 'd'.repeat(24)
  };

  it('accepts the documented launch without email or subscriptions', () => {
    const result = run('production-readiness-check.sh', {
      ...productionEnv,
      EMAIL_DELIVERY: 'disabled',
      SUBSCRIPTIONS: 'disabled'
    });
    expect(result.stderr).toBe('');
    expect(result.status).toBe(0);
  });

  it('still requires email settings and a billing provider otherwise', () => {
    const withoutEmail = run('production-readiness-check.sh', { ...productionEnv, SUBSCRIPTIONS: 'disabled' });
    expect(withoutEmail.status).toBe(1);
    expect(withoutEmail.stderr).toContain('- SMTP_HOST');

    const withoutBilling = run('production-readiness-check.sh', { ...productionEnv, EMAIL_DELIVERY: 'disabled' });
    expect(withoutBilling.status).toBe(1);
    expect(withoutBilling.stderr).toContain('SUBSCRIPTIONS=disabled');
  });
});
