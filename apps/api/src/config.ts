import dotenv from 'dotenv';
import { checkServerIdentity } from 'node:tls';
import type { PoolConfig } from 'pg';

dotenv.config({ quiet: true });

function required(name: string): string {
  const value = process.env[name];
  if (!value?.trim()) {
    throw new Error(`${name} must be set to a non-empty value`);
  }
  return value;
}

function readPort(name: string, fallback: number): number {
  const value = process.env[name]?.trim();
  if (!value) {
    return fallback;
  }

  const port = Number(value);
  if (!/^\d+$/.test(value) || port < 1 || port > 65535) {
    throw new Error(`${name} must be an integer between 1 and 65535`);
  }
  return port;
}

function readDatabaseSsl(host: string): PoolConfig['ssl'] {
  const mode = process.env.DB_SSL_MODE?.trim() || 'verify-full';
  const ca = process.env.DB_SSL_CA?.trim().replace(/\\n/g, '\n');

  switch (mode) {
    case 'verify-full':
      return {
        rejectUnauthorized: true,
        checkServerIdentity: (_, certificate) =>
          checkServerIdentity(host, certificate),
        ...(ca ? { ca } : {}),
      };
    case 'require':
    case 'disable':
      if (ca) {
        throw new Error('DB_SSL_CA requires DB_SSL_MODE=verify-full');
      }
      return mode === 'require' ? { rejectUnauthorized: false } : false;
    default:
      throw new Error('DB_SSL_MODE must be verify-full, require, or disable');
  }
}

function readAllowedOrigins(): ReadonlySet<string> {
  const value = process.env.CORS_ALLOWED_ORIGINS?.trim();
  if (!value) {
    return new Set();
  }

  return new Set(
    value.split(',').map((entry) => {
      const origin = entry.trim();
      if (/^https?:\/\/[^/\\?#@*\s]+\/?$/i.test(origin)) {
        try {
          const url = new URL(origin);
          if (!url.hostname.includes('*')) {
            return url.origin;
          }
        } catch {
          // Report invalid URLs with the setting name below.
        }
      }
      throw new Error(
        'CORS_ALLOWED_ORIGINS must contain comma-separated, exact HTTP(S) origins',
      );
    }),
  );
}

const databaseHost = required('DB_HOST');

export const config = {
  port: readPort('PORT', 5000),
  database: {
    user: required('DB_USER'),
    host: databaseHost,
    database: required('DB_NAME'),
    password: required('DB_PASSWORD'),
    port: readPort('DB_PORT', 5432),
    ssl: readDatabaseSsl(databaseHost),
  },
  allowedOrigins: readAllowedOrigins(),
};
