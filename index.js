import fs from 'fs-extra';
import path from 'path';

export async function generateFiles(targetDir, projectName, options) {
  const ext = options.typescript ? 'ts' : 'js';
  const tsx = options.typescript ? 'tsx' : 'jsx';
  const write = (filePath, content) =>
    fs.outputFileSync(path.join(targetDir, filePath), content.trimStart());

  // ─── package.json ──────────────────────────────────────────────────────
  write('package.json', `
{
  "name": "${projectName}",
  "version": "0.1.0",
  "private": true,
  "scripts": {
    "dev": "next dev",
    "build": "next build",
    "start": "next start",
    "lint": "next lint"
  },
  "dependencies": {
    "next": "14.2.0",
    "react": "^18",
    "react-dom": "^18",
    "zod": "^3.23.0",
    "axios": "^1.7.0"
  },
  "devDependencies": {
    "@types/node": "^20",
    "@types/react": "^18",
    "@types/react-dom": "^18",
    "typescript": "^5",
    "eslint": "^8",
    "eslint-config-next": "14.2.0"
  }
}
`);

  // ─── tsconfig.json ────────────────────────────────────────────────────
  if (options.typescript) {
    write('tsconfig.json', `
{
  "compilerOptions": {
    "lib": ["dom", "dom.iterable", "esnext"],
    "allowJs": true,
    "skipLibCheck": true,
    "strict": true,
    "noEmit": true,
    "esModuleInterop": true,
    "module": "esnext",
    "moduleResolution": "bundler",
    "resolveJsonModule": true,
    "isolatedModules": true,
    "jsx": "preserve",
    "incremental": true,
    "plugins": [{ "name": "next" }],
    "paths": { "@/*": ["./src/*"] }
  },
  "include": ["next-env.d.ts", "**/*.ts", "**/*.tsx", ".next/types/**/*.ts"],
  "exclude": ["node_modules"]
}
`);
  }

  // ─── .env.example ─────────────────────────────────────────────────────
  write('.env.example', `
# External API
API_BASE_URL=https://your-api.com/
API_USER=your_user
API_PASS=your_password

# Encryption
# Generate a strong key: node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
# Use SHA-256 minimum for HMAC signing, SHA-512 for sensitive data
# Use AES-256-GCM for symmetric payload encryption
CRYPTO_SECRET_KEY=replace_with_64_char_hex_string
CRYPTO_IV_LENGTH=16
`);

  // ─── .gitignore ───────────────────────────────────────────────────────
  write('.gitignore', `
.env
.env.local
.env*.local
.next/
node_modules/
out/
.DS_Store
*.pem
`);

  // ─── errors/AppError.ts ───────────────────────────────────────────────
  write(`src/errors/AppError.${ext}`, `
export class AppError extends Error {
  constructor(
    public readonly code: string,
    message: string,
    public readonly statusCode: number = 500,
    public readonly layer: 'client' | 'route' | 'server' = 'server'
  ) {
    super(message);
    this.name = 'AppError';
  }
}

export const ErrorCodes = {
  EXTERNAL_API_ERROR:  'EXTERNAL_API_ERROR',
  VALIDATION_ERROR:    'VALIDATION_ERROR',
  DECRYPT_FAILED:      'DECRYPT_FAILED',
  UNAUTHORIZED:        'UNAUTHORIZED',
  NOT_FOUND:           'NOT_FOUND',
} as const;
`);

  // ─── errors/errorHandler.ts ───────────────────────────────────────────
  write(`src/errors/errorHandler.${ext}`, `
import { NextResponse } from 'next/server';
import { AppError } from './AppError';

export function handleRouteError(error: unknown): NextResponse {
  if (error instanceof AppError) {
    return NextResponse.json(
      { error: error.message, code: error.code },
      { status: error.statusCode }
    );
  }
  console.error('[Route] Unhandled error:', error);
  return NextResponse.json(
    { error: 'Internal server error', code: 'UNKNOWN' },
    { status: 500 }
  );
}
`);

  // ─── utils/cryptoUtil.ts — GUIDANCE ONLY, no implementation ──────────
  write(`src/utils/cryptoUtil.${ext}`, `
/**
 * CryptoLayer Architecture — Encrypted Transport Layer
 * ─────────────────────────────────────────────────────
 *
 * SECURITY GUIDANCE (implement with your own keys):
 *
 * Recommended algorithm: AES-256-GCM (authenticated encryption)
 *   - Key derivation: PBKDF2 or scrypt from CRYPTO_SECRET_KEY
 *   - Hash for HMAC signatures: SHA-256 minimum, SHA-512 for sensitive data
 *   - Always include a version prefix to support key rotation:
 *     format: "v1:<iv_hex>:<authTag_hex>:<ciphertext_hex>"
 *
 * Node.js built-in 'crypto' module is recommended — no extra dependencies.
 *
 * Key rotation strategy:
 *   - Prefix payloads with version: "v1:..." | "v2:..."
 *   - Decrypt reads the version and picks the right key/algorithm
 *   - Encrypt always writes the latest version
 *
 * References:
 *   https://nodejs.org/api/crypto.html#cryptocreatecipherivalgorithm-key-iv-options
 *   https://cheatsheetseries.owasp.org/cheatsheets/Cryptographic_Storage_Cheat_Sheet.html
 */

const CURRENT_VERSION = 'v1';

/**
 * Encrypts a string payload using AES-256-GCM.
 * Returns a versioned string: "v1:<iv>:<authTag>:<ciphertext>"
 *
 * @param data - Plain text to encrypt
 * @returns Versioned encrypted string
 */
export function encrypt(data: string): string {
  // TODO: implement using Node.js crypto module with AES-256-GCM
  // Key must come from process.env.CRYPTO_SECRET_KEY (server-side only)
  throw new Error('encrypt() not implemented — see utils/cryptoUtil.ts for guidance');
}

/**
 * Decrypts a versioned payload produced by encrypt().
 * Supports multiple versions for key rotation.
 *
 * @param payload - Versioned encrypted string "v1:..."
 * @returns Decrypted plain text
 */
export function decrypt(payload: string): string {
  const [version] = payload.split(':');
  switch (version) {
    case 'v1':
      // TODO: implement v1 decryption
      throw new Error('decrypt() not implemented — see utils/cryptoUtil.ts for guidance');
    default:
      throw new Error(\`Unknown encryption version: \${version}\`);
  }
}
`);

  // ─── utils/dateUtil.ts ────────────────────────────────────────────────
  write(`src/utils/dateUtil.${ext}`, `
export function isExpired(date: Date): boolean {
  return date < new Date();
}

export function formatDate(date: Date, locale = 'es-SV'): string {
  return new Intl.DateTimeFormat(locale).format(date);
}
`);

  // ─── constants/routes.ts ─────────────────────────────────────────────
  write(`src/constants/routes.${ext}`, `
export const ROUTES = {
  HOME: '/',
  DASHBOARD: '/dashboard',
} as const;
`);

  // ─── constants/queryKeys.ts ───────────────────────────────────────────
  write(`src/constants/queryKeys.${ext}`, `
export const QUERY_KEYS = {
  // Add your React Query keys here
  // Example: VIGENCIA_PAGO: ['vigencia-pago'],
} as const;
`);

  // ─── lib/http.ts ──────────────────────────────────────────────────────
  write(`src/lib/http.${ext}`, `
import axios from 'axios';

/**
 * Server-side axios instance.
 * Never import this in client components.
 */
export const httpServer = axios.create({
  baseURL: process.env.API_BASE_URL,
  timeout: 5000,
  headers: { 'Content-Type': 'application/json' },
});
`);

  // ─── Example module: example-feature ─────────────────────────────────
  write(`src/modules/example-feature/dto/exampleFeature.dto.${ext}`, `
/** Shape as returned by the external API — do not modify to match your app */
export interface ExampleFeatureDTO {
  id: string;
  // Add fields as the API returns them
}
`);

  write(`src/modules/example-feature/hooks/useExampleFeature.${ext}`, `
import { useState, useCallback } from 'react';

export function useExampleFeature() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetch = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      // Call services/cliente here
      setData(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unknown error');
    } finally {
      setLoading(false);
    }
  }, []);

  return { data, loading, error, fetch };
}
`);

  write(`src/modules/example-feature/index.${ext}`, `
/** Public API of this module — import only from here */
export { useExampleFeature } from './hooks/useExampleFeature';
export type { ExampleFeatureDTO } from './dto/exampleFeature.dto';
`);

  // ─── Example schema ───────────────────────────────────────────────────
  write(`src/schemas/example.schema.${ext}`, `
import { z } from 'zod';

export const ExampleSchema = z.object({
  id: z.string().min(1),
  // Add your validation rules here
});

export type Example = z.infer<typeof ExampleSchema>;
`);

  // ─── Example API route ────────────────────────────────────────────────
  write(`src/app/api/example/route.${ext}`, `
import { NextResponse } from 'next/server';
import { handleRouteError } from '@/errors/errorHandler';
import { encrypt } from '@/utils/cryptoUtil';

export async function GET() {
  try {
    // 1. Call services/server/
    const data = { message: 'CryptoLayer Architecture is running' };

    // 2. Encrypt and return
    const encrypted = encrypt(JSON.stringify({ success: true, data }));
    return NextResponse.json({ data: encrypted });

  } catch (error) {
    return handleRouteError(error);
  }
}
`);

  // ─── README.md ────────────────────────────────────────────────────────
  write('README.md', `
# ${projectName}

> Scaffolded with [CryptoLayer Architecture](https://github.com/Ericksistem/cryptolayer-architecture)

## Getting started

\`\`\`bash
cp .env.example .env.local
npm run dev
\`\`\`

## Implement encryption

Open \`src/utils/cryptoUtil.ts\` and implement \`encrypt()\` / \`decrypt()\`  
following the guidance in that file (AES-256-GCM, SHA-256/SHA-512 HMAC).

## Architecture reference

\`\`\`
cryptolayer-cli info
\`\`\`
`);
}
