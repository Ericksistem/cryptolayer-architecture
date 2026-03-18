import fs from 'fs-extra';
import path from 'path';
import chalk from 'chalk';
import ora from 'ora';
import inquirer from 'inquirer';
import { execSync } from 'child_process';
import { generateFiles } from './templates/index.js';

export async function createProject(projectName, options) {
  const targetDir = path.resolve(process.cwd(), projectName);

  // Check if directory already exists
  if (fs.existsSync(targetDir)) {
    const { overwrite } = await inquirer.prompt([{
      type: 'confirm',
      name: 'overwrite',
      message: `Directory "${projectName}" already exists. Overwrite?`,
      default: false,
    }]);
    if (!overwrite) {
      console.log(chalk.yellow('\nAborted.'));
      process.exit(0);
    }
    fs.removeSync(targetDir);
  }

  console.log(chalk.bold(`\nScaffolding CryptoLayer Architecture into ${chalk.cyan(projectName)}\n`));

  const spinner = ora('Creating folder structure...').start();

  try {
    // ─── Folder structure ───────────────────────────────────────────────
    const folders = [
      'src/app/api/.gitkeep',
      'src/modules/.gitkeep',
      'src/components/atomos/.gitkeep',
      'src/components/moleculas/.gitkeep',
      'src/components/organismos/.gitkeep',
      'src/components/plantillas/.gitkeep',
      'src/components/ui/.gitkeep',
      'src/services/cliente/.gitkeep',
      'src/services/server/.gitkeep',
      'src/schemas/.gitkeep',
      'src/dto/.gitkeep',
      'src/types/.gitkeep',
      'src/errors/.gitkeep',
      'src/hooks/.gitkeep',
      'src/context/.gitkeep',
      'src/store/.gitkeep',
      'src/utils/.gitkeep',
      'src/constants/.gitkeep',
      'src/middlewares/.gitkeep',
      'src/lib/.gitkeep',
      'src/styles/.gitkeep',
    ];

    folders.forEach(f => {
      fs.ensureFileSync(path.join(targetDir, f));
    });

    spinner.succeed('Folder structure created');

    // ─── Generate files ─────────────────────────────────────────────────
    spinner.start('Generating base files...');
    await generateFiles(targetDir, projectName, options);
    spinner.succeed('Base files generated');

    // ─── Install dependencies ────────────────────────────────────────────
    if (!options.skipInstall) {
      spinner.start('Installing dependencies...');
      execSync('npm install', { cwd: targetDir, stdio: 'ignore' });
      spinner.succeed('Dependencies installed');
    }

    // ─── Done ─────────────────────────────────────────────────────────────
    console.log(chalk.green('\n✔ CryptoLayer Architecture scaffolded successfully!\n'));
    console.log(chalk.bold('  Next steps:\n'));
    console.log(`  ${chalk.cyan('cd')} ${projectName}`);
    if (options.skipInstall) {
      console.log(`  ${chalk.cyan('npm install')}`);
    }
    console.log(`  ${chalk.cyan('npm run dev')}\n`);

    console.log(chalk.gray('  📖 Docs: https://github.com/Ericksistem/cryptolayer-architecture'));
    console.log(chalk.gray('  🔐 Remember: implement AES-256-GCM in utils/cryptoUtil.ts\n'));

  } catch (error) {
    spinner.fail('Something went wrong');
    console.error(chalk.red(error.message));
    process.exit(1);
  }
}
