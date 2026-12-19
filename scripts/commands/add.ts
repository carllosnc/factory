import fs from 'fs-extra';
import path from 'path';
import { execSync } from 'child_process';
import chalk from 'chalk';
import ora from 'ora';
import enquirer from 'enquirer';
import {
  collectRequiredPackages,
  getComponentFiles,
  getPackageRoot,
  loadRegistry,
  resolveTransitiveComponents,
} from '../registry';
import {
  copyBaseFiles,
  copyTestUtilsFile,
  formatPackageInstallCommand,
  getDefaultComponentsDir,
  getMissingDependencies,
  getProjectInfo,
  loadConfig,
  normalizeDirPath,
  rewriteRelativeImports,
  updateRootBarrelFile,
} from '../utils';
import { logger } from '../logger';
import type { AddOptions, ComponentEntry, RegistryManifest } from '../types';

interface EnquirerPrompts {
  MultiSelect: new (opts: {
    name: string;
    message: string;
    choices: Array<{ name: string; message: string; value: string }>;
  }) => { run(): Promise<string[]> };
  Confirm: new (opts: {
    name: string;
    message: string;
    initial?: boolean;
  }) => { run(): Promise<boolean> };
}

const { MultiSelect, Confirm } = enquirer as unknown as EnquirerPrompts;

interface CopyComponentResult {
  key: string;
  name: string;
  copied: string[];
  kept: string[];
}

async function copyComponent(
  key: string,
  entry: ComponentEntry,
  packageRoot: string,
  outputDirAbs: string,
  baseDirAbs: string,
  options: { force?: boolean; tests?: boolean; silent?: boolean }
): Promise<CopyComponentResult> {
  const targetCompDir = path.join(outputDirAbs, entry.dir);
  const candidateFiles = getComponentFiles(entry, Boolean(options.tests));

  const planned: Array<{
    relSource: string;
    sourcePath: string;
    targetPath: string;
    fileName: string;
    isTestFile: boolean;
    exists: boolean;
  }> = [];

  for (const relSource of candidateFiles) {
    const sourcePath = path.resolve(packageRoot, relSource);
    const fileName = path.basename(relSource);
    const targetPath = path.join(targetCompDir, fileName);

    if (!(await fs.pathExists(sourcePath))) {
      throw new Error(`Source file not found in package: ${sourcePath}`);
    }

    planned.push({
      relSource,
      sourcePath,
      targetPath,
      fileName,
      isTestFile: /\.(test|spec)\.(ts|tsx)$/.test(fileName),
      exists: await fs.pathExists(targetPath),
    });
  }

  const conflicts = planned.filter((f) => f.exists);
  let overwrite = Boolean(options.force);

  if (conflicts.length > 0 && !overwrite && !options.silent) {
    if (process.stdin.isTTY && process.stdout.isTTY) {
      try {
        const prompt = new Confirm({
          name: 'overwrite',
          message: `${conflicts.length} file(s) for ${entry.name} already exist. Overwrite?`,
          initial: false,
        });
        overwrite = await prompt.run();
      } catch {
        overwrite = false;
      }
    }
  }

  await fs.ensureDir(targetCompDir);

  const copied: string[] = [];
  const kept: string[] = [];

  for (const file of planned) {
    if (file.exists && !overwrite) {
      kept.push(file.fileName);
      continue;
    }

    const raw = await fs.readFile(file.sourcePath, 'utf8');
    const transformed = rewriteRelativeImports(raw, {
      isTestFile: file.isTestFile,
      componentDirAbs: targetCompDir,
      baseDirAbs,
      outputDirAbs,
    });
    await fs.writeFile(file.targetPath, transformed, 'utf8');
    copied.push(file.fileName);
  }

  if (kept.length > 0 && !options.silent) {
    logger.warning(
      `Kept existing file(s) for ${entry.name}: ${kept.join(', ')} (use --force to overwrite).`
    );
  }

  return { key, name: entry.name, copied, kept };
}

async function promptComponentSelection(manifest: RegistryManifest): Promise<string[]> {
  const choices = Object.entries(manifest.components)
    .map(([slug, entry]) => ({
      name: slug,
      message: `${entry.name} (${slug})`,
      value: slug,
    }))
    .sort((a, b) => a.message.localeCompare(b.message));

  try {
    const prompt = new MultiSelect({
      name: 'components',
      message: 'Select components to add (Space to select, Enter to confirm):',
      choices,
    });
    return await prompt.run();
  } catch {
    process.exit(0);
  }
}

export async function handleAdd(
  componentArgs: string[] | undefined,
  options: AddOptions = {}
): Promise<void> {
  const cwd = process.cwd();
  const packageRoot = getPackageRoot();
  const manifest = loadRegistry(packageRoot);
  const info = await getProjectInfo(cwd);
  const config = await loadConfig(cwd);
  const silent = Boolean(options.json);

  const rawOutput =
    options.output ?? config?.componentsDir ?? getDefaultComponentsDir(info);
  const componentsDir = normalizeDirPath(rawOutput) || getDefaultComponentsDir(info);
  const outputDirAbs = path.resolve(cwd, componentsDir);

  const baseDir =
    options.output !== undefined
      ? componentsDir
      : normalizeDirPath(config?.baseDir ?? componentsDir) || componentsDir;
  const baseDirAbs = path.resolve(cwd, baseDir);

  const requestedList = Array.isArray(componentArgs) ? componentArgs : [];
  let targetQueries: string[];

  if (options.all) {
    targetQueries = Object.keys(manifest.components);
  } else if (requestedList.length > 0) {
    targetQueries = requestedList;
  } else if (!process.stdin.isTTY || !process.stdout.isTTY || silent) {
    logger.error(
      'No component specified in non-interactive mode. Usage: factory add <components...>'
    );
    process.exitCode = 1;
    return;
  } else {
    targetQueries = await promptComponentSelection(manifest);
  }

  if (targetQueries.length === 0) return;

  const { keys, missing } = resolveTransitiveComponents(manifest, targetQueries);

  if (missing.length > 0) {
    for (const unknownName of missing) {
      logger.error(`Component "${unknownName}" not found in registry.`);
    }
    process.exitCode = 1;
    if (keys.length === 0) return;
  }

  // Ensure base files (factory.ts, ThemeContext.tsx) exist so copied components compile
  const baseResult = await copyBaseFiles(packageRoot, baseDirAbs, manifest, {
    force: Boolean(options.force),
  });
  if (baseResult.copied.length > 0 && !silent) {
    logger.success(`Installed base files: ${baseResult.copied.join(', ')}.`);
  }

  // Copy test-utils helper when --tests is requested
  let testUtilsStatus: 'copied' | 'kept' | 'skipped' = 'skipped';
  if (options.tests) {
    testUtilsStatus = await copyTestUtilsFile(packageRoot, outputDirAbs, {
      force: Boolean(options.force),
      baseDirAbs,
    });
    if (testUtilsStatus === 'copied' && !silent) {
      logger.success('Installed test-utils.tsx for component tests.');
    }
  }

  const results: CopyComponentResult[] = [];
  let addedAny = false;

  for (const key of keys) {
    const entry = manifest.components[key];
    const spinner = ora({
      text: `Adding ${chalk.bold(entry.name)}...`,
      isSilent: silent || !process.stdout.isTTY,
    }).start();

    try {
      const res = await copyComponent(
        key,
        entry,
        packageRoot,
        outputDirAbs,
        baseDirAbs,
        {
          force: options.force,
          tests: options.tests,
          silent,
        }
      );
      results.push(res);
      addedAny = true;
      spinner.stop();
      if (!silent) {
        logger.success(`Component ${chalk.bold(entry.name)} added.`);
      }
    } catch (error) {
      spinner.stop();
      logger.error(`Error adding ${entry.name}`);
      if (error instanceof Error) logger.error(error.message);
      process.exitCode = 1;
    }
  }

  if (!addedAny) return;

  await updateRootBarrelFile(outputDirAbs, manifest, { baseDirAbs });

  const requiredPackages = collectRequiredPackages(manifest, keys);
  const missingPackages = await getMissingDependencies(requiredPackages, cwd);
  const useExpoInstall = info.hasExpo || !info.hasReactNative;
  const installCmd =
    missingPackages.length > 0
      ? formatPackageInstallCommand(missingPackages, { useExpo: useExpoInstall, cwd })
      : null;

  let installedDependencies = false;

  if (missingPackages.length > 0 && installCmd) {
    const shouldInstall = options.install !== false && info.hasPackageJson;

    if (shouldInstall) {
      const installSpinner = ora({
        text: `Installing missing native dependencies (${missingPackages.join(', ')})...`,
        isSilent: silent || !process.stdout.isTTY,
      }).start();
      try {
        execSync(installCmd, {
          stdio: silent ? 'pipe' : 'inherit',
          cwd,
        });
        installSpinner.stop();
        installedDependencies = true;
        if (!silent) {
          logger.success('Native dependencies installed.');
        }
      } catch {
        installSpinner.stop();
        if (!silent) {
          logger.error('Failed to install dependencies. Please run:');
          logger.bold(`  ${installCmd}`);
        }
        process.exitCode = 1;
      }
    } else if (!silent) {
      logger.info(`Install missing dependencies: ${chalk.bold(installCmd)}`);
    }
  }

  if (silent) {
    console.log(
      JSON.stringify(
        {
          componentsDir,
          baseFilesCopied: baseResult.copied,
          testUtilsStatus,
          added: results,
          requiredPackages,
          missingPackages,
          installCommand: installCmd,
          installedDependencies,
        },
        null,
        2
      )
    );
  }
}
