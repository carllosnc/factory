import fs from 'fs-extra';
import path from 'path';
import chalk from 'chalk';
import {
  collectRequiredPackages,
  getPackageRoot,
  loadRegistry,
  resolveComponentKey,
  resolveTransitiveComponents,
} from '../registry';
import {
  formatExpoInstallCommand,
  getDefaultComponentsDir,
  getProjectInfo,
  loadConfig,
} from '../utils';
import { logger } from '../logger';
import type { InfoOptions } from '../types';

export async function handleInfo(
  componentQuery: string,
  options: InfoOptions = {}
): Promise<void> {
  const cwd = process.cwd();
  const packageRoot = getPackageRoot();
  const manifest = loadRegistry(packageRoot);

  const matchedKey = resolveComponentKey(manifest, componentQuery);
  if (!matchedKey) {
    logger.error(`Component "${componentQuery}" not found in registry.`);
    process.exitCode = 1;
    return;
  }

  const entry = manifest.components[matchedKey];
  const info = await getProjectInfo(cwd);
  const config = await loadConfig(cwd);
  const componentsDir = config?.componentsDir ?? getDefaultComponentsDir(info);
  const compPath = path.resolve(cwd, componentsDir, entry.dir);
  const installed = await fs.pathExists(compPath);

  const { keys: transitiveKeys } = resolveTransitiveComponents(manifest, [matchedKey]);
  const transitiveDeps = transitiveKeys.filter((k) => k !== matchedKey);
  const allPackages = collectRequiredPackages(manifest, transitiveKeys);

  const exportedSymbols: string[] = [];
  const propsDefinitions: string[] = [];

  const publicFiles = new Set(
    entry.exports.flatMap((exp) => {
      const normalized = exp.replace(/^\.\//, '');
      return [`src/factory/${normalized}.ts`, `src/factory/${normalized}.tsx`];
    })
  );

  for (const relFile of entry.files) {
    const absFile = path.resolve(packageRoot, relFile);
    if (!(await fs.pathExists(absFile))) continue;
    const source = await fs.readFile(absFile, 'utf8');

    if (publicFiles.size === 0 || publicFiles.has(relFile)) {
      for (const match of source.matchAll(/export\s+(?:function|const)\s+([A-Za-z0-9_]+)/g)) {
        if (!exportedSymbols.includes(match[1])) {
          exportedSymbols.push(match[1]);
        }
      }
    }

    for (const match of source.matchAll(
      /(?:export\s+)?(?:interface|type)\s+[A-Za-z0-9_]*Props\b[\s\S]*?(?=\nexport\s|\nconst\s|\nfunction\s|$)/g
    )) {
      propsDefinitions.push(match[0].trim());
    }
  }

  const payload = {
    key: matchedKey,
    name: entry.name,
    dir: entry.dir,
    installed,
    installCommand: `npx @carllosnc/factory add ${matchedKey}`,
    expoInstallCommand:
      allPackages.length > 0 ? formatExpoInstallCommand(allPackages) : null,
    files: entry.files,
    testFiles: entry.testFiles,
    baseDependencies: entry.baseDependencies,
    registryDependencies: entry.registryDependencies,
    transitiveDependencies: transitiveDeps,
    dependencies: entry.dependencies,
    allDependencies: allPackages,
    exports: exportedSymbols,
    propsDefinitions,
  };

  if (options.json) {
    console.log(JSON.stringify(payload, null, 2));
    return;
  }

  logger.bold(`\n${entry.name} (${matchedKey})\n`);
  logger.info(
    `Status:                ${installed ? chalk.green('installed') : chalk.dim('available')}`
  );
  logger.info(`Install:               ${chalk.bold(payload.installCommand)}`);
  logger.info(`Files:                 ${entry.files.join(', ')}`);
  if (entry.testFiles.length > 0) {
    logger.info(`Test Files (--tests):  ${entry.testFiles.join(', ')}`);
  }
  logger.info(
    `Base Dependencies:     ${entry.baseDependencies.join(', ') || 'none'}`
  );
  logger.info(
    `Internal Dependencies: ${entry.registryDependencies.join(', ') || 'none'}`
  );
  if (transitiveDeps.length > entry.registryDependencies.length) {
    logger.info(`Transitive Deps:       ${transitiveDeps.join(', ')}`);
  }
  logger.info(
    `Native Packages:       ${entry.dependencies.join(', ') || 'none'}`
  );
  if (allPackages.length > 0) {
    logger.info(`Expo Install:          ${chalk.bold(payload.expoInstallCommand!)}`);
  }
  logger.info(`Exports:               ${exportedSymbols.join(', ') || entry.name}`);

  if (propsDefinitions.length > 0) {
    logger.bold('\nProps Definitions:');
    for (const block of propsDefinitions) {
      console.log(`\n${block}`);
    }
  }
  console.log();
}
