#!/usr/bin/env node

import { program } from 'commander';
import chalk from 'chalk';
import { createProject } from '../lib/generator.js';
import { readFileSync } from 'fs';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const pkg = JSON.parse(readFileSync(join(__dirname, '../package.json'), 'utf8'));

console.log(chalk.cyan(`
 ██████╗██████╗ ██╗   ██╗██████╗ ████████╗ ██████╗
██╔════╝██╔══██╗╚██╗ ██╔╝██╔══██╗╚══██╔══╝██╔═══██╗
██║     ██████╔╝ ╚████╔╝ ██████╔╝   ██║   ██║   ██║
██║     ██╔══██╗  ╚██╔╝  ██╔═══╝    ██║   ██║   ██║
╚██████╗██║  ██║   ██║   ██║        ██║   ╚██████╔╝
 ╚═════╝╚═╝  ╚═╝   ╚═╝   ╚═╝        ╚═╝    ╚═════╝
`));
console.log(chalk.bold('  CryptoLayer Architecture CLI') + chalk.gray(` v${pkg.version}`));
console.log(chalk.gray('  by Erick Caceres · github.com/Ericksistem\n'));

program
  .name('cryptolayer')
  .description('Scaffold a Next.js project with CryptoLayer Architecture')
  .version(pkg.version);

program
  .command('init <project-name>')
  .description('Create a new project with CryptoLayer Architecture')
  .option('-t, --typescript', 'Use TypeScript (default: true)', true)
  .option('--no-typescript', 'Use JavaScript instead of TypeScript')
  .option('--skip-install', 'Skip npm install after scaffolding')
  .option('--hash <algorithm>', 'Encryption algorithm hint: sha256 | sha512', 'sha256')
  .action(async (projectName, options) => {
    await createProject(projectName, options);
  });

program
  .command('info')
  .description('Show CryptoLayer Architecture layer reference')
  .action(() => {
    console.log(chalk.bold('\n📐 CryptoLayer Architecture — Layer Reference\n'));

    const layers = [
      { name: 'app/', desc: 'Next.js App Router — pages and API route handlers only' },
      { name: 'modules/', desc: 'Self-contained features: components + hooks + dto + index.ts' },
      { name: 'components/', desc: 'Atomic Design: atomos / moleculas / organismos / plantillas / ui' },
      { name: 'services/cliente/', desc: 'Client-side fetch + payload decryption' },
      { name: 'services/server/', desc: 'Server-side axios with credentials (never exposed to browser)' },
      { name: 'schemas/', desc: 'Zod runtime validation — validates API responses before use' },
      { name: 'dto/', desc: 'External API contracts (backend-owned shape, e.g. Strapi, REST)' },
      { name: 'types/', desc: 'Internal types owned by your application' },
      { name: 'errors/', desc: 'AppError class + centralized route error handler' },
      { name: 'hooks/', desc: 'Shared ViewModels — state + business logic, no JSX' },
      { name: 'context/', desc: 'UI-local state (theme, open modal, locale)' },
      { name: 'store/', desc: 'Global business state (auth, user, permissions)' },
      { name: 'utils/', desc: 'Pure functions — no state, no side effects' },
      { name: 'constants/', desc: 'Fixed values — routes, config, query keys' },
      { name: 'middlewares/', desc: 'Auth guards, rate limiting, global error handling' },
      { name: 'lib/', desc: 'Third-party client initializations (axios instance, etc.)' },
    ];

    layers.forEach(({ name, desc }) => {
      console.log(`  ${chalk.cyan(name.padEnd(26))} ${chalk.gray(desc)}`);
    });

    console.log(chalk.bold('\n🔐 Encrypted Transport Layer\n'));
    console.log(chalk.gray('  route.ts   →  encrypt(payload)  →  HTTPS  →  decrypt(payload)  →  hook'));
    console.log(chalk.gray('  Recommended: SHA-256 minimum, SHA-512 for sensitive data'));
    console.log(chalk.gray('  Use AES-256-GCM for symmetric encryption of payloads\n'));
  });

program.parse();
