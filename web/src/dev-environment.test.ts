import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';

type PublishedPort = { host_ip?: string; published: string; target: number };
type Mount = { type: string; source: string; target: number | string };
type ComposeService = {
  ports?: PublishedPort[];
  environment?: Record<string, string>;
  depends_on?: Record<string, { condition: string }>;
  restart?: string;
  healthcheck?: { test: string[] };
  volumes?: Mount[];
};
type ComposeVolume = { name: string; external?: boolean; driver?: string; driver_opts?: Record<string, string> };
type DevEnvironment = {
  name: string;
  services: Record<string, ComposeService>;
  volumes?: Record<string, ComposeVolume>;
};

const repositoryRoot = fileURLToPath(new URL('../..', import.meta.url));

const coldComposeStartLimitMs = 60_000;

const devEnvironment: DevEnvironment = JSON.parse(
  execFileSync('docker', ['compose', 'config', '--format', 'json'], {
    cwd: repositoryRoot,
    encoding: 'utf8',
    timeout: coldComposeStartLimitMs,
  }),
);

function service(name: string): ComposeService {
  const found = devEnvironment.services[name];
  if (!found) throw new Error(`the dev environment has no ${name} service`);
  return found;
}

function runtimeImageSteps(): string[] {
  const dockerfile = readFileSync(`${repositoryRoot}/Dockerfile`, 'utf8');
  return dockerfile.slice(dockerfile.lastIndexOf('\nFROM ')).split('\n');
}

describe('the dev environment', () => {
  it('keeps the worksheet store on loopback port 5446 for local runs and the e2e server', () => {
    expect(service('postgres').ports).toEqual([
      expect.objectContaining({ host_ip: '127.0.0.1', published: '5446', target: 5432 }),
    ]);
  });

  it('keeps the worksheet store running after a reboot or an abandoned session', () => {
    expect(service('postgres').restart).toBe('unless-stopped');
  });

  it('keeps worksheets in a named volume that outlives the store container', () => {
    expect(service('postgres').volumes).toEqual([
      expect.objectContaining({ type: 'volume', source: 'postgres-data', target: '/var/lib/postgresql/data' }),
    ]);
  });

  it('keeps that volume as a local store that compose creates for this project', () => {
    const { name, volumes } = devEnvironment;
    expect(volumes?.['postgres-data']).toEqual({ name: `${name}_postgres-data` });
  });

  it('reports the store healthy only over TCP, which the first-start init server does not serve', () => {
    expect(service('postgres').healthcheck?.test.join(' ')).toContain('pg_isready -h 127.0.0.1 ');
  });

  it('answers on the address and port the dev probe reads', () => {
    expect(service('api').ports).toEqual([
      expect.objectContaining({ host_ip: '10.13.13.4', published: '7070', target: 7070 }),
    ]);
  });

  it('listens inside the container on the port it publishes', () => {
    expect(service('api').environment?.PORT).toBe('7070');
  });

  it('opens worksheets in the store it starts beside', () => {
    expect(service('api').environment?.DATABASE_URL).toBe(
      'postgresql://worksheets:worksheets@postgres:5432/worksheets',
    );
  });

  it('starts only after the worksheet store reports healthy', () => {
    expect(service('api').depends_on?.postgres?.condition).toBe('service_healthy');
  });

  it('comes back after the process or the daemon restarts', () => {
    expect(service('api').restart).toBe('unless-stopped');
  });

  it('reports healthy only when its home page names this project', () => {
    const probe = service('api').healthcheck?.test.join(' ') ?? '';
    expect(probe).toContain('http://127.0.0.1:7070/');
    expect(probe).toContain('Currency Converter');
  });

  it('lets its unprivileged user read the web export from an owner-only checkout', () => {
    expect(runtimeImageSteps()).toContain('COPY --from=web-export --chmod=755 /build/web/out web/out');
  });
});
