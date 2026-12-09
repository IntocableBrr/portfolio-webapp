const assert = require('node:assert/strict');
const { execFile, spawn } = require('node:child_process');
const { randomUUID } = require('node:crypto');
const { once } = require('node:events');
const {
  mkdtempSync,
  readFileSync,
  rmdirSync,
  rmSync,
  writeFileSync,
} = require('node:fs');
const { createServer } = require('node:net');
const { tmpdir } = require('node:os');
const { join, resolve } = require('node:path');
const { after, before, describe, it } = require('node:test');
const { setTimeout: delay } = require('node:timers/promises');
const { promisify } = require('node:util');
const { Client } = require('pg');

const exec = promisify(execFile);
const host = '127.0.0.1';
const origin = 'https://frontend.example.test';
const configPath = resolve(__dirname, '../dist/config.js');
const serverPath = resolve(__dirname, '../dist/server.js');
const schema = readFileSync(resolve(__dirname, '../dev/init.sql'), 'utf8');
const cwd = mkdtempSync(join(tmpdir(), 'portfolio-api-test-'));
const password = randomUUID();
const dbName = 'portfolio_test';
const appEnv = {
  SystemRoot: process.env.SystemRoot,
  DB_HOST: host,
  DB_USER: dbName,
  DB_NAME: dbName,
  DB_PASSWORD: password,
};

after(() => rmdirSync(cwd));

async function readConfig(overrides = {}) {
  const script = `console.log(JSON.stringify(require(${JSON.stringify(configPath)}).config, (_, value) => value instanceof Set ? [...value] : value))`;
  const { stdout } = await exec(process.execPath, ['-e', script], {
    cwd,
    env: { ...appEnv, ...overrides },
  });
  return JSON.parse(stdout);
}

describe('environment configuration', () => {
  it('uses verified TLS and safe defaults', async () => {
    const config = await readConfig();
    assert.equal(config.port, 5000);
    assert.equal(config.database.port, 5432);
    assert.deepEqual(config.database.ssl, { rejectUnauthorized: true });
    assert.deepEqual(config.allowedOrigins, []);
  });

  it('loads .env and prioritizes the process environment', async () => {
    const envPath = join(cwd, '.env');
    writeFileSync(
      envPath,
      'PORT=5100\nDB_PORT=5433\nDB_SSL_MODE=disable\nCORS_ALLOWED_ORIGINS=https://FRONTEND.example.test/\n',
    );
    try {
      const config = await readConfig({ PORT: '5200' });
      assert.equal(config.port, 5200);
      assert.equal(config.database.port, 5433);
      assert.equal(config.database.ssl, false);
      assert.deepEqual(config.allowedOrigins, [origin]);
    } finally {
      rmSync(envPath);
    }
  });

  it('accepts explicit TLS compatibility mode and escaped PEM contents', async () => {
    const compat = await readConfig({ DB_SSL_MODE: 'require' });
    assert.deepEqual(compat.database.ssl, { rejectUnauthorized: false });
    const config = await readConfig({ DB_SSL_CA: 'first\\nsecond' });
    assert.deepEqual(config.database.ssl, {
      rejectUnauthorized: true,
      ca: 'first\nsecond',
    });
  });

  for (const [name, value] of [
    ['DB_HOST', ''],
    ['DB_NAME', ''],
    ['DB_USER', ''],
    ['DB_PASSWORD', ''],
    ['PORT', '0'],
    ['DB_PORT', '65536'],
    ['DB_SSL_MODE', 'allow'],
    ['CORS_ALLOWED_ORIGINS', 'https://*.example.test'],
  ]) {
    it(`rejects invalid ${name}`, async () => {
      await assert.rejects(readConfig({ [name]: value }), {
        stderr: new RegExp(`${name} must`),
      });
    });
  }

  it('rejects a custom CA when certificate verification is disabled', async () => {
    await assert.rejects(
      readConfig({ DB_SSL_MODE: 'disable', DB_SSL_CA: 'custom CA' }),
      { stderr: /DB_SSL_CA requires DB_SSL_MODE=verify-full/ },
    );
  });
});

describe('contact API with PostgreSQL', () => {
  const container = `portfolio-api-test-${randomUUID()}`;
  let dockerContext;
  let containerStarted = false;
  let api;
  let db;
  let baseUrl;
  const dockerEnv = { ...process.env };
  delete dockerEnv.DOCKER_HOST;
  delete dockerEnv.DOCKER_CONTEXT;

  const docker = async (...args) =>
    (
      await exec('docker', args, { env: dockerEnv, timeout: 120_000 })
    ).stdout.trim();

  async function waitFor(check, details) {
    for (let attempt = 0; attempt < 100; attempt++) {
      if (await check()) return;
      await delay(200);
    }
    throw new Error(details());
  }

  before(
    async () => {
      dockerContext = await docker('context', 'show');
      const endpoint = JSON.parse(
        await docker(
          'context',
          'inspect',
          dockerContext,
          '--format',
          '{{json .Endpoints.docker.Host}}',
        ),
      );
      assert.match(
        endpoint,
        /^(?:npipe:\/\/\/\/\.\/pipe\/|unix:\/\/\/)/,
        'PostgreSQL integration requires a local Docker context',
      );
      await docker(
        '--context',
        dockerContext,
        'run',
        '--detach',
        '--rm',
        '--name',
        container,
        '--publish',
        `${host}::5432`,
        '--env',
        `POSTGRES_DB=${dbName}`,
        '--env',
        `POSTGRES_USER=${dbName}`,
        '--env',
        `POSTGRES_PASSWORD=${password}`,
        'postgres:16-bookworm',
      );
      containerStarted = true;
      const published = await docker(
        '--context',
        dockerContext,
        'port',
        container,
        '5432/tcp',
      );
      const port = Number(/^127\.0\.0\.1:(\d+)$/.exec(published)?.[1]);
      assert.ok(
        Number.isInteger(port) && port > 0,
        'Expected a loopback database port',
      );

      await waitFor(
        async () => {
          const client = new Client({
            host,
            port,
            user: dbName,
            database: dbName,
            password,
            ssl: false,
            connectionTimeoutMillis: 500,
          });
          try {
            await client.connect();
            db = client;
            return true;
          } catch {
            await client.end();
            return false;
          }
        },
        () => 'Test PostgreSQL container did not accept connections',
      );
      await db.query(schema);

      const probe = createServer().listen(0, host);
      await once(probe, 'listening');
      const apiPort = probe.address().port;
      await promisify(probe.close.bind(probe))();
      baseUrl = `http://${host}:${apiPort}`;
      api = spawn(process.execPath, [serverPath], {
        cwd,
        env: {
          ...appEnv,
          DB_PORT: String(port),
          DB_SSL_MODE: 'disable',
          PORT: String(apiPort),
          CORS_ALLOWED_ORIGINS: origin,
        },
      });
      let logs = '';
      api.stdout.on('data', (chunk) => {
        logs += chunk;
      });
      api.stderr.on('data', (chunk) => {
        logs += chunk;
      });
      await waitFor(
        () => {
          if (api.exitCode !== null) throw new Error(logs);
          return (
            logs.includes('Connected to PostgreSQL') &&
            logs.includes(`Portfolio API listening on port ${apiPort}`)
          );
        },
        () => `API did not start against test PostgreSQL: ${logs}`,
      );
    },
    { timeout: 180_000 },
  );

  after(async () => {
    try {
      if (api && api.exitCode === null && api.signalCode === null) {
        const exited = once(api, 'exit');
        api.kill();
        await exited;
      }
      await db?.end();
    } finally {
      if (containerStarted)
        await docker('--context', dockerContext, 'rm', '--force', container);
    }
  });

  function send(ip, fields) {
    return fetch(`${baseUrl}/api/contact`, {
      method: 'POST',
      signal: AbortSignal.timeout(5000),
      headers: { 'Content-Type': 'application/json', 'X-Forwarded-For': ip },
      body: JSON.stringify({
        email: 'contact@example.test',
        message: 'A message',
        ...fields,
      }),
    });
  }

  async function assertRateLimit(response, seconds) {
    assert.equal(response.status, 429);
    const body = await response.json();
    assert.equal(body.success, false);
    assert.equal(body.blocked, true);
    assert.equal(body.retryAfterSeconds, seconds);
  }

  it('allows the configured CORS preflight and withholds permission for other origins', async () => {
    for (const value of [origin, 'https://other.example.test']) {
      const response = await fetch(`${baseUrl}/api/contact`, {
        method: 'OPTIONS',
        signal: AbortSignal.timeout(5000),
        headers: {
          Origin: value,
          'Access-Control-Request-Method': 'POST',
          'Access-Control-Request-Headers': 'Content-Type',
        },
      });
      if (value === origin) {
        assert.equal(response.status, 204);
        assert.equal(
          response.headers.get('access-control-allow-origin'),
          origin,
        );
        assert.match(
          response.headers.get('access-control-allow-headers'),
          /content-type/i,
        );
      } else {
        assert.equal(response.headers.get('access-control-allow-origin'), null);
      }
    }
  });

  it('rejects missing email, blank messages, and malformed emails without inserting rows', async () => {
    for (const [fields, error] of [
      [{ email: null }, 'Email and message are required'],
      [{ message: ' ' }, 'Email and message are required'],
      [{ email: 'invalid' }, 'Invalid email format'],
    ]) {
      const response = await send('192.0.2.1', fields);
      assert.equal(response.status, 400);
      assert.deepEqual(await response.json(), { success: false, error });
    }
    const { rowCount } = await db.query(
      "SELECT 1 FROM contact_messages WHERE ip_address = '192.0.2.1'",
    );
    assert.equal(rowCount, 0);
  });

  it('stores normalized fields in PostgreSQL', async () => {
    const response = await send('192.0.2.2', {
      name: ' Sender ',
      email: ' Success@Example.Test ',
      message: ' Hello ',
    });
    assert.equal(response.status, 200);
    assert.equal((await response.json()).success, true);
    const { rows } = await db.query(
      'SELECT name, email, message, ip_address FROM contact_messages WHERE ip_address = $1',
      ['192.0.2.2'],
    );
    assert.deepEqual(rows, [
      {
        name: 'Sender',
        email: 'success@example.test',
        message: 'Hello',
        ip_address: '192.0.2.2',
      },
    ]);
  });

  it('returns a generic 500 when PostgreSQL cannot query the contact table', async () => {
    await db.query(
      'ALTER TABLE contact_messages RENAME TO unavailable_contact_messages',
    );
    try {
      const response = await send('192.0.2.3', {});
      assert.equal(response.status, 500);
      assert.deepEqual(await response.json(), {
        success: false,
        error: 'Database error',
      });
    } finally {
      await db.query(
        'ALTER TABLE unavailable_contact_messages RENAME TO contact_messages',
      );
    }
  });

  it('blocks repeat submissions within 60 seconds from the same IP', async () => {
    assert.equal(
      (await send('192.0.2.4', { email: 'cooldown@example.test' })).status,
      200,
    );
    await assertRateLimit(
      await send('192.0.2.4', { email: 'different@example.test' }),
      60,
    );
  });

  it('blocks a sixth submission from the same IP within 15 minutes', async () => {
    await db.query(`INSERT INTO contact_messages (email, message, ip_address, created_at)
      SELECT 'fixture@example.test', 'Previous message', '192.0.2.5', now() - interval '2 minutes'
      FROM generate_series(1, 5)`);
    await assertRateLimit(await send('192.0.2.5', {}), 900);
  });

  it('blocks a fourth submission for the same email across different IPs', async () => {
    for (const index of [6, 7, 8]) {
      assert.equal(
        (await send(`192.0.2.${index}`, { email: 'Email-Limit@Example.Test' }))
          .status,
        200,
      );
    }
    await assertRateLimit(
      await send('192.0.2.9', { email: 'email-limit@example.test' }),
      43200,
    );
  });
});
