import fs from 'fs-extra';
import path from 'path';
import chalk from 'chalk';
import { getPackageRoot, loadRegistry } from '../registry';
import { getDefaultComponentsDir, getProjectInfo, loadConfig } from '../utils';
import { logger } from '../logger';
import type { ListOptions } from '../types';

export async function handleList(options: ListOptions = {}): Promise<void> {
  const cwd = process.cwd();
  const packageRoot = getPackageRoot();
  const manifest = loadRegistry(packageRoot);
  const info = await getProjectInfo(cwd);
  const config = await loadConfig(cwd);
  const componentsDir = config?.componentsDir ?? getDefaultComponentsDir(info);
  const targetBase = path.resolve(cwd, componentsDir);

  const keys = Object.keys(manifest.components).sort((a, b) =>
    manifest.components[a].name.localeCompare(manifest.components[b].name)
  );

  const entries = keys.map((key) => {
    const entry = manifest.components[key];
    const compPath = path.join(targetBase, entry.dir);
    const installed = fs.existsSync(compPath);
    return {
      key,
      name: entry.name,
      dir: entry.dir,
      installed,
      files: entry.files,
      dependencies: entry.dependencies,
      registryDependencies: entry.registryDependencies,
    };
  });

  const filtered = options.installed ? entries.filter((e) => e.installed) : entries;

  if (options.json) {
    console.log(JSON.stringify(filtered, null, 2));
    return;
  }

  const installedCount = entries.filter((e) => e.installed).length;
  logger.bold('\nFactory Components Registry\n');
  logger.info(`Components directory: ${chalk.bold(componentsDir)}`);
  logger.info(
    `Total: ${chalk.bold(String(entries.length))} components (${chalk.green(`${installedCount} installed`)})\n`
  );

  for (const item of filtered) {
    const statusBadge = item.installed
      ? chalk.green('[installed]')
      : chalk.dim('[available]');
    const label = `${item.name} (${item.key})`;
    const regDeps =
      item.registryDependencies.length > 0
        ? chalk.cyan(` requires: ${item.registryDependencies.join(', ')}`)
        : '';
    const pkgDeps =
      item.dependencies.length > 0
        ? chalk.dim(` [${item.dependencies.join(', ')}]`)
        : '';
    console.log(`  ${statusBadge} ${chalk.bold(label.padEnd(30))}${regDeps}${pkgDeps}`);
  }

  console.log();
  if (!options.installed) {
    logger.info(`Tip: Run ${chalk.bold('factory add <component>')} to install a component.`);
  }
}
