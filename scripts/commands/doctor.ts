import fs from 'fs-extra';
import path from 'path';
import chalk from 'chalk';
import {
  collectRequiredPackages,
  getPackageRoot,
  loadRegistry,
  resolveTransitiveComponents,
} from '../registry';
import {
  CONFIG_FILE,
  formatExpoInstallCommand,
  getDefaultComponentsDir,
  getInstalledPackages,
  getMissingDependencies,
  getPackageManager,
  getProjectInfo,
  loadConfig,
} from '../utils';
import { logger } from '../logger';
import type { DoctorOptions } from '../types';

export interface DoctorCheckResult {
  id: string;
  label: string;
  status: 'pass' | 'warn' | 'fail';
  message: string;
  fix?: string;
}

export interface DoctorReport {
  healthy: boolean;
  errors: number;
  warnings: number;
  componentsDir: string;
  installedComponents: string[];
  packageManager: string;
  projectRoot: string;
  checks: DoctorCheckResult[];
}

const BABEL_CONFIG_CANDIDATES = [
  'babel.config.js',
  'babel.config.cjs',
  'babel.config.mjs',
  '.babelrc',
  '.babelrc.json',
];

async function findBabelConfig(cwd: string): Promise<string | null> {
  for (const candidate of BABEL_CONFIG_CANDIDATES) {
    const full = path.resolve(cwd, candidate);
    if (await fs.pathExists(full)) return full;
  }
  return null;
}

export async function inspectBabelReanimated(cwd: string): Promise<{
  babelFile: string | null;
  hasReanimatedPlugin: boolean;
  isPluginLast: boolean | null;
}> {
  const babelFile = await findBabelConfig(cwd);
  if (!babelFile) {
    return { babelFile: null, hasReanimatedPlugin: false, isPluginLast: null };
  }

  const content = await fs.readFile(babelFile, 'utf8');
  const pluginMatch = content.match(
    /['"](react-native-reanimated\/plugin|react-native-worklets\/plugin)['"]/
  );
  const hasReanimatedPlugin = Boolean(pluginMatch);

  let isPluginLast: boolean | null = null;
  if (hasReanimatedPlugin) {
    const pluginsArrayMatch = content.match(/plugins\s*:\s*\[([\s\S]*?)\]/);
    if (pluginsArrayMatch) {
      const items = pluginsArrayMatch[1]
        .split(',')
        .map((s) => s.trim())
        .filter((s) => s.length > 0 && !s.startsWith('//'));
      const lastItem = items[items.length - 1] ?? '';
      isPluginLast =
        lastItem.includes('react-native-reanimated/plugin') ||
        lastItem.includes('react-native-worklets/plugin');
    }
  }

  return {
    babelFile: path.relative(cwd, babelFile).replace(/\\/g, '/'),
    hasReanimatedPlugin,
    isPluginLast,
  };
}

export async function runDoctorChecks(cwd: string = process.cwd()): Promise<DoctorReport> {
  const packageRoot = getPackageRoot();
  const manifest = loadRegistry(packageRoot);
  const info = await getProjectInfo(cwd);
  const config = await loadConfig(cwd);
  const componentsDir = config?.componentsDir ?? getDefaultComponentsDir(info);
  const baseDir = config?.baseDir ?? componentsDir;
  const targetComponentsAbs = path.resolve(cwd, componentsDir);
  const targetBaseAbs = path.resolve(cwd, baseDir);

  const checks: DoctorCheckResult[] = [];

  // 1. Project & Expo / React Native check
  if (!info.hasPackageJson) {
    checks.push({
      id: 'package-json',
      label: 'Project package.json',
      status: 'fail',
      message: 'package.json not found in current directory.',
    });
  } else {
    const missingCore = await getMissingDependencies(['react', 'react-native'], cwd);
    if (missingCore.length === 0) {
      checks.push({
        id: 'core-rn',
        label: 'React Native / Expo runtime',
        status: 'pass',
        message: info.hasExpo
          ? 'Expo and React Native dependencies detected.'
          : 'React Native dependencies detected.',
      });
    } else {
      checks.push({
        id: 'core-rn',
        label: 'React Native / Expo runtime',
        status: 'warn',
        message: `Missing core packages: ${missingCore.join(', ')}.`,
      });
    }
  }

  // 2. Factory config & base files
  const configExists = await fs.pathExists(path.resolve(cwd, CONFIG_FILE));
  checks.push({
    id: 'factory-config',
    label: 'Factory config',
    status: configExists ? 'pass' : 'warn',
    message: configExists
      ? `${CONFIG_FILE} found (componentsDir: ${componentsDir}).`
      : `${CONFIG_FILE} not found (using detected default: ${componentsDir}).`,
    fix: configExists ? undefined : 'Run "factory init"',
  });

  const missingBaseFiles: string[] = [];
  for (const relFile of manifest.baseFiles) {
    const fileName = path.basename(relFile);
    if (!(await fs.pathExists(path.join(targetBaseAbs, fileName)))) {
      missingBaseFiles.push(fileName);
    }
  }

  if (missingBaseFiles.length === 0) {
    checks.push({
      id: 'base-files',
      label: 'Factory base files',
      status: 'pass',
      message: `Base files found in ${baseDir} (factory.ts, ThemeContext.tsx).`,
    });
  } else {
    checks.push({
      id: 'base-files',
      label: 'Factory base files',
      status: 'fail',
      message: `Missing base files in ${baseDir}: ${missingBaseFiles.join(', ')}.`,
      fix: 'Run "factory init" to install base files.',
    });
  }

  // 3. Scan installed components
  const installedComponents: string[] = [];
  for (const [slug, entry] of Object.entries(manifest.components)) {
    const compDir = path.join(targetComponentsAbs, entry.dir);
    if (await fs.pathExists(compDir)) {
      installedComponents.push(slug);
    }
  }
  installedComponents.sort((a, b) => a.localeCompare(b));

  // Verify transitive internal component deps are installed
  if (installedComponents.length > 0) {
    const { keys: neededKeys } = resolveTransitiveComponents(
      manifest,
      installedComponents
    );
    const installedSet = new Set(installedComponents);
    const missingInternal = neededKeys.filter((k) => !installedSet.has(k));

    if (missingInternal.length === 0) {
      checks.push({
        id: 'internal-deps',
        label: 'Installed component dependencies',
        status: 'pass',
        message: `${installedComponents.length} component(s) installed with all internal dependencies satisfied.`,
      });
    } else {
      checks.push({
        id: 'internal-deps',
        label: 'Installed component dependencies',
        status: 'fail',
        message: `Missing internal Factory dependencies: ${missingInternal.join(', ')}.`,
        fix: `Run "factory add ${missingInternal.join(' ')}"`,
      });
    }

    // Check required native packages for installed components
    const requiredNative = collectRequiredPackages(manifest, neededKeys);
    const missingNative = await getMissingDependencies(requiredNative, cwd);
    if (missingNative.length === 0) {
      checks.push({
        id: 'native-deps',
        label: 'Required Expo / Native packages',
        status: 'pass',
        message:
          requiredNative.length > 0
            ? `All ${requiredNative.length} required native package(s) installed.`
            : 'Installed components require no extra native packages.',
      });
    } else {
      const cmd = formatExpoInstallCommand(missingNative);
      checks.push({
        id: 'native-deps',
        label: 'Required Expo / Native packages',
        status: 'fail',
        message: `Missing native packages for installed components: ${missingNative.join(', ')}.`,
        fix: `Run "${cmd}"`,
      });
    }
  } else {
    checks.push({
      id: 'installed-components',
      label: 'Installed components',
      status: 'warn',
      message: `No Factory components found in ${componentsDir} yet.`,
      fix: 'Run "factory add button" to add your first component.',
    });
  }

  // 4. Babel & Reanimated plugin check
  const installedPkgs = await getInstalledPackages(cwd);
  const needsReanimated =
    installedPkgs.has('react-native-reanimated') ||
    collectRequiredPackages(manifest, installedComponents).includes(
      'react-native-reanimated'
    );

  const babelInfo = await inspectBabelReanimated(cwd);
  if (!babelInfo.babelFile) {
    checks.push({
      id: 'babel-config',
      label: 'Babel / Reanimated plugin',
      status: needsReanimated ? 'warn' : 'pass',
      message: needsReanimated
        ? 'No babel.config.js found. Reanimated requires "react-native-reanimated/plugin" (or Expo SDK default Babel preset with worklets).'
        : 'No custom Babel config detected (not required until Reanimated components are added).',
      fix: needsReanimated
        ? "Add plugins: ['react-native-reanimated/plugin'] to babel.config.js"
        : undefined,
    });
  } else if (!babelInfo.hasReanimatedPlugin) {
    checks.push({
      id: 'babel-config',
      label: 'Babel / Reanimated plugin',
      status: needsReanimated ? 'fail' : 'warn',
      message: `${babelInfo.babelFile} does not include "react-native-reanimated/plugin" or "react-native-worklets/plugin".`,
      fix: `Add 'react-native-reanimated/plugin' as the last entry in plugins inside ${babelInfo.babelFile}.`,
    });
  } else if (babelInfo.isPluginLast === false) {
    checks.push({
      id: 'babel-config',
      label: 'Babel / Reanimated plugin',
      status: 'warn',
      message: `Reanimated plugin found in ${babelInfo.babelFile}, but it must be listed last in the plugins array.`,
      fix: `Move 'react-native-reanimated/plugin' to the end of plugins in ${babelInfo.babelFile}.`,
    });
  } else {
    checks.push({
      id: 'babel-config',
      label: 'Babel / Reanimated plugin',
      status: 'pass',
      message: `Reanimated Babel plugin configured in ${babelInfo.babelFile}.`,
    });
  }

  const errors = checks.filter((c) => c.status === 'fail').length;
  const warnings = checks.filter((c) => c.status === 'warn').length;

  return {
    healthy: errors === 0,
    errors,
    warnings,
    componentsDir,
    installedComponents,
    packageManager: getPackageManager(cwd),
    projectRoot: cwd,
    checks,
  };
}

export async function handleDoctor(options: DoctorOptions = {}): Promise<void> {
  const report = await runDoctorChecks(process.cwd());

  if (options.json) {
    console.log(JSON.stringify(report, null, 2));
    if (!report.healthy) {
      process.exitCode = 1;
    }
    return;
  }

  logger.bold('\nFactory UI - Health Check\n');

  for (const check of report.checks) {
    if (check.status === 'pass') {
      logger.success(check.message);
    } else if (check.status === 'warn') {
      logger.warning(check.message);
      if (check.fix) logger.info(`  Fix: ${chalk.bold(check.fix)}`);
    } else {
      logger.error(check.message);
      if (check.fix) logger.info(`  Fix: ${chalk.bold(check.fix)}`);
    }
  }

  logger.bold('\nEnvironment Info:');
  logger.bold(`  Package Manager: ${report.packageManager}`);
  logger.bold(`  Components Dir:  ${report.componentsDir}`);
  logger.bold(`  Installed:       ${report.installedComponents.length} component(s)`);
  logger.bold(`  Project Root:    ${report.projectRoot}\n`);

  if (report.healthy) {
    logger.success('Everything looks good! Your Factory setup is healthy.\n');
  } else {
    logger.error(
      `Found ${report.errors} error(s). Please address them before continuing.\n`
    );
    process.exitCode = 1;
  }
}
