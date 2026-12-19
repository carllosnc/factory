import path from 'path';
import chalk from 'chalk';
import ora from 'ora';
import enquirer from 'enquirer';
import { getPackageRoot, loadRegistry } from '../registry';
import {
  CONFIG_FILE,
  copyBaseFiles,
  formatExpoInstallCommand,
  getDefaultComponentsDir,
  getInstalledPackages,
  getMissingDependencies,
  getProjectInfo,
  loadConfig,
  normalizeDirPath,
  saveConfig,
  updateRootBarrelFile,
} from '../utils';
import { logger } from '../logger';
import type { InitOptions } from '../types';

interface EnquirerPrompts {
  Input: new (opts: {
    name: string;
    message: string;
    initial?: string;
  }) => { run(): Promise<string> };
  Confirm: new (opts: {
    name: string;
    message: string;
    initial?: boolean;
  }) => { run(): Promise<boolean> };
}

const { Input, Confirm } = enquirer as unknown as EnquirerPrompts;

const CORE_RN_PACKAGES = ['react', 'react-native'];
const COMMON_NATIVE_PACKAGES = [
  'react-native-reanimated',
  '@shopify/react-native-skia',
  'react-native-gesture-handler',
  '@expo/vector-icons',
  'expo-haptics',
  'react-native-safe-area-context',
];

export interface InitResultPayload {
  initialized: boolean;
  componentsDir: string;
  baseFilesCopied: string[];
  baseFilesKept: string[];
  barrelFile: string;
  configFile: string | null;
  expoCheck: {
    hasExpo: boolean;
    hasReactNative: boolean;
    coreMissing: string[];
    nativeInstalled: string[];
    nativeMissing: string[];
    recommendedInstallCommand: string | null;
  };
}

export async function handleInit(options: InitOptions = {}): Promise<void> {
  const cwd = process.cwd();
  const packageRoot = getPackageRoot();
  const manifest = loadRegistry(packageRoot);
  const info = await getProjectInfo(cwd);
  const existingConfig = await loadConfig(cwd);
  const defaultDir =
    normalizeDirPath(existingConfig?.componentsDir ?? getDefaultComponentsDir(info)) ||
    getDefaultComponentsDir(info);

  const silent = Boolean(options.json);
  let spinner: ReturnType<typeof ora> | undefined;

  try {
    const explicitDir = options.output ?? options.componentsDir;
    const hasExplicitFlags = Boolean(
      options.yes || options.json || explicitDir !== undefined
    );
    const isAgentOrCiEnv = Boolean(
      process.env.CI ||
        process.env.CLAUDECODE ||
        process.env.CURSOR_AGENT ||
        process.env.CODEX_SANDBOX ||
        process.env.ANTIGRAVITY_AGENT
    );
    const isNonInteractive =
      hasExplicitFlags ||
      isAgentOrCiEnv ||
      !process.stdin.isTTY ||
      !process.stdout.isTTY;

    let componentsDirRaw: string;
    let shouldSave: boolean;

    if (isNonInteractive) {
      componentsDirRaw = explicitDir ?? defaultDir;
      shouldSave = true;
    } else {
      const dirPrompt = new Input({
        name: 'componentsDir',
        message: 'Where would you like to store your Factory components?',
        initial: defaultDir,
      });
      componentsDirRaw = await dirPrompt.run();

      const savePrompt = new Confirm({
        name: 'save',
        message: `Save configuration to ${CONFIG_FILE}?`,
        initial: true,
      });
      shouldSave = await savePrompt.run();
    }

    const componentsDir = normalizeDirPath(componentsDirRaw) || defaultDir;
    const targetDirAbs = path.resolve(cwd, componentsDir);

    spinner = ora({
      text: 'Initializing Factory...',
      isSilent: silent || !process.stdout.isTTY,
    }).start();

    const { copied, kept } = await copyBaseFiles(packageRoot, targetDirAbs, manifest, {
      force: options.force,
    });

    const barrelAbs = await updateRootBarrelFile(targetDirAbs, manifest);
    const barrelRel = path.relative(cwd, barrelAbs).replace(/\\/g, '/');

    if (shouldSave) {
      await saveConfig({ componentsDir }, cwd);
    }

    // Expo & React Native dependency check
    const coreMissing = await getMissingDependencies(CORE_RN_PACKAGES, cwd);
    const installedPkgs = await getInstalledPackages(cwd);
    const nativeInstalled = COMMON_NATIVE_PACKAGES.filter((pkg) =>
      installedPkgs.has(pkg)
    );
    const nativeMissing = COMMON_NATIVE_PACKAGES.filter(
      (pkg) => !installedPkgs.has(pkg)
    );
    const recommendedInstallCommand =
      nativeMissing.length > 0 ? formatExpoInstallCommand(nativeMissing) : null;

    spinner.stop();

    if (silent) {
      const payload: InitResultPayload = {
        initialized: true,
        componentsDir,
        baseFilesCopied: copied,
        baseFilesKept: kept,
        barrelFile: barrelRel,
        configFile: shouldSave ? CONFIG_FILE : null,
        expoCheck: {
          hasExpo: info.hasExpo,
          hasReactNative: info.hasReactNative,
          coreMissing,
          nativeInstalled,
          nativeMissing,
          recommendedInstallCommand,
        },
      };
      console.log(JSON.stringify(payload, null, 2));
      return;
    }

    logger.success('Factory initialized successfully.');
    logger.bold('\nInitialization Summary:');
    logger.info(`  Components Dir: ${chalk.bold(componentsDir)}`);
    if (copied.length > 0) {
      logger.info(`  Base Files:     ${chalk.bold(copied.join(', '))} (copied)`);
    }
    if (kept.length > 0) {
      logger.warning(
        `  Base Files:     ${chalk.bold(kept.join(', '))} (kept existing; use --force to overwrite)`
      );
    }
    logger.info(`  Barrel File:    ${chalk.bold(barrelRel)}`);
    if (shouldSave) {
      logger.info(`  Configuration:  ${chalk.bold(CONFIG_FILE)} saved`);
    }

    logger.bold('\nExpo Dependency Check:');
    if (info.hasExpo) {
      logger.success('  Expo project detected.');
    } else if (info.hasReactNative) {
      logger.info('  React Native project detected (non-Expo).');
    } else if (info.hasPackageJson) {
      logger.warning('  Neither Expo nor React Native found in package.json.');
    } else {
      logger.warning('  No package.json found in current directory.');
    }

    if (coreMissing.length > 0 && info.hasPackageJson) {
      logger.warning(`  Missing core packages: ${coreMissing.join(', ')}`);
    }

    if (nativeInstalled.length > 0) {
      logger.success(`  Native packages installed: ${nativeInstalled.join(', ')}`);
    }
    if (nativeMissing.length > 0) {
      logger.info(
        `  Optional component packages not yet installed: ${chalk.dim(nativeMissing.join(', '))}`
      );
      if (options.install === false) {
        logger.info(
          `  Skipping install (--no-install). Per-component deps are checked on ${chalk.bold('factory add')}.`
        );
      } else {
        logger.info(
          `  Tip: ${chalk.bold('factory add <component>')} installs only the native packages needed by each component.`
        );
      }
    }

    console.log();
    logger.info(
      `Next step: Wrap your app with ${chalk.bold('<ThemeProvider>')} and run ${chalk.bold('factory add button')}.`
    );
  } catch (error) {
    spinner?.stop();
    if (error instanceof Error && error.message === 'cancelled') {
      process.exit(0);
    }
    logger.error('Failed to initialize Factory.');
    if (error instanceof Error) logger.error(error.message);
    process.exitCode = 1;
  } finally {
    spinner?.stop();
  }
}
