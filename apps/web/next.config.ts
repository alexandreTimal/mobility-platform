import { existsSync } from 'node:fs';
import path from 'node:path';
import type { NextConfig } from 'next';

// Le `.env` est unique, à la racine du dépôt (créé par `pnpm bootstrap`).
// Next.js ne lit que celui de `apps/web` : on charge donc celui de la racine.
const rootEnv = path.resolve(process.cwd(), '../../.env');
if (existsSync(rootEnv)) {
  process.loadEnvFile(rootEnv);
}

// En-têtes de sécurité définis une seule fois pour tout le site (AD-5).
// La CSP autorise uniquement notre origine et l'API Supabase (authentification,
// AD-4). `unsafe-inline` sur les scripts reste nécessaire à l'hydratation de
// Next.js sans nonce ; `unsafe-eval` et les websockets ne sont ajoutés qu'en
// développement (rechargement à chaud).
function buildContentSecurityPolicy(): string {
  const isDev = process.env.NODE_ENV !== 'production';
  let supabaseOrigin = '';
  try {
    supabaseOrigin = new URL(process.env.NEXT_PUBLIC_SUPABASE_URL ?? '').origin;
  } catch {
    // Variable absente (ex. CI sans .env) : la CSP reste limitée à 'self'.
  }
  return [
    "default-src 'self'",
    `script-src 'self' 'unsafe-inline'${isDev ? " 'unsafe-eval'" : ''}`,
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data:",
    "font-src 'self'",
    `connect-src 'self'${supabaseOrigin ? ` ${supabaseOrigin}` : ''}${isDev ? ' ws:' : ''}`,
    "base-uri 'self'",
    "form-action 'self'",
    "frame-ancestors 'none'",
    "object-src 'none'",
  ].join('; ');
}

const securityHeaders = [
  { key: 'Content-Security-Policy', value: buildContentSecurityPolicy() },
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  { key: 'X-Frame-Options', value: 'DENY' },
  { key: 'Strict-Transport-Security', value: 'max-age=63072000; includeSubDomains' },
  { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
];

const nextConfig: NextConfig = {
  transpilePackages: ['@mobility/shared', '@mobility/db'],
  poweredByHeader: false,
  async headers() {
    return [{ source: '/:path*', headers: securityHeaders }];
  },
};

export default nextConfig;
