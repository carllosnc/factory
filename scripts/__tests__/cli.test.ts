/** @jest-environment node */
import fs from 'fs-extra';
import path from 'path';
import { execSync } from 'child_process';
import {
  formatExpoInstallCommand,
  formatPackageInstallCommand,
  normalizeDirPath,
  rewriteRelativeImports,
} from '../utils';
import { inspectBabelReanimated } from '../commands/doctor';

const PROJECT_ROOT = path.resolve(__dirname, '../..');
const CLI_BUNDLE = path.resolve(PROJECT_ROOT, 'exec/cli.js');
const TEMP_ROOT = path.resolve(PROJECT_ROOT, 'tmp/cli-tests');
const SPAWN_TIMEOUT = 20000;

function runCli(args: string, cwd: string): string {
  return execSync(`node "${CLI_BUNDLE}" ${args}`, {
    cwd,
    encoding: 'utf8',
    stdio: 'pipe',
    timeout: SPAWN_TIMEOUT,
  });
}

describe('CLI helper utilities', () => {
  it('normalizes directory paths to POSIX format', () => {
    expect(normalizeDirPath('src\\factory\\')).toBe('src/factory');
    expect(normalizeDirPath('./src/components/ui/')).toBe('src/components/ui');
    expect(normalizeDirPath('.')).toBe('');
  });

  it('rewrites relative test-utils and custom baseDir imports', () => {
    const testSrc = `import { render } from '../../test-utils';\nimport { Button } from './Button';`;
    expect(rewriteRelativeImports(testSrc, { isTestFile: true })).toContain(
      `from '../test-utils'`
    );

    const compSrc = `import { colors } from '../factory';\nimport { useTheme } from '../ThemeContext';`;
    const rewritten = rewriteRelativeImports(compSrc, {
      componentDirAbs: '/app/src/components/Button',
      outputDirAbs: '/app/src/components',
      baseDirAbs: '/app/src/theme',
    });
    expect(rewritten).toContain(`from '../../theme/factory'`);
    expect(rewritten).toContain(`from '../../theme/ThemeContext'`);
  });

  it('formats expo and package manager install commands', () => {
    expect(
      formatExpoInstallCommand(['expo-haptics', 'react-native-reanimated'])
    ).toBe('npx expo install expo-haptics react-native-reanimated');

    expect(
      formatPackageInstallCommand(['expo-haptics'], { useExpo: true })
    ).toBe('npx expo install expo-haptics');
  });

  it('inspects babel.config.js for Reanimated plugin presence and ordering', async () => {
    const dir = path.join(TEMP_ROOT, 'babel-check');
    await fs.ensureDir(dir);

    const validBabel = `module.exports = { presets: ['babel-preset-expo'], plugins: ['other-plugin', 'react-native-reanimated/plugin'] };`;
    await fs.writeFile(path.join(dir, 'babel.config.js'), validBabel, 'utf8');
    const valid = await inspectBabelReanimated(dir);
    expect(valid.hasReanimatedPlugin).toBe(true);
    expect(valid.isPluginLast).toBe(true);

    const wrongOrder = `module.exports = { presets: ['babel-preset-expo'], plugins: ['react-native-reanimated/plugin', 'other-plugin'] };`;
    await fs.writeFile(path.join(dir, 'babel.config.js'), wrongOrder, 'utf8');
    const ordered = await inspectBabelReanimated(dir);
    expect(ordered.hasReanimatedPlugin).toBe(true);
    expect(ordered.isPluginLast).toBe(false);

    const missingPlugin = `module.exports = { presets: ['babel-preset-expo'], plugins: [] };`;
    await fs.writeFile(path.join(dir, 'babel.config.js'), missingPlugin, 'utf8');
    const missing = await inspectBabelReanimated(dir);
    expect(missing.hasReanimatedPlugin).toBe(false);
  });
});

describe('Factory CLI end-to-end (exec/cli.js)', () => {
  beforeAll(async () => {
    await fs.remove(TEMP_ROOT);
    await fs.ensureDir(TEMP_ROOT);
    if (!(await fs.pathExists(CLI_BUNDLE))) {
      throw new Error(
        `Compiled CLI not found at ${CLI_BUNDLE}. Run "bun run build:cli" before running CLI tests.`
      );
    }
  });

  afterAll(async () => {
    await fs.remove(TEMP_ROOT);
  });

  it('lists all registry components with --json support', () => {
    const text = runCli('list', PROJECT_ROOT);
    expect(text).toContain('Factory Components Registry');
    expect(text).toContain('Button');
    expect(text).toContain('BottomSheet');

    const parsed = JSON.parse(runCli('list --json', PROJECT_ROOT)) as Array<{
      key: string;
      name: string;
    }>;
    expect(parsed.length).toBeGreaterThanOrEqual(20);
    expect(parsed.some((c) => c.key === 'button')).toBe(true);
    expect(parsed.some((c) => c.key === 'bottom-sheet')).toBe(true);
  });

  it('prints component files, internal deps, and native packages with info', () => {
    const info = JSON.parse(runCli('info button --json', PROJECT_ROOT)) as {
      key: string;
      name: string;
      files: string[];
      registryDependencies: string[];
      dependencies: string[];
      expoInstallCommand: string;
    };

    expect(info.key).toBe('button');
    expect(info.name).toBe('Button');
    expect(info.files).toContain('src/factory/Button/Button.tsx');
    expect(info.registryDependencies).toContain('text');
    expect(info.dependencies).toEqual(
      expect.arrayContaining([
        '@shopify/react-native-skia',
        'expo-haptics',
        'react-native-reanimated',
      ])
    );
    expect(info.expoInstallCommand).toContain('npx expo install');
  });

  it('initializes base files and factory.json with init -y --no-install --json', async () => {
    const dir = path.join(TEMP_ROOT, 'init-test');
    await fs.ensureDir(dir);
    await fs.writeJson(path.join(dir, 'package.json'), {
      name: 'consumer-app',
      dependencies: {
        expo: '^58.0.0',
        react: '19.3.0',
        'react-native': '0.88.1',
      },
    });

    const out = runCli('init -y -o src/ui --no-install --json', dir);
    const payload = JSON.parse(out);

    expect(payload.initialized).toBe(true);
    expect(payload.componentsDir).toBe('src/ui');
    expect(payload.baseFilesCopied).toEqual(
      expect.arrayContaining(['factory.ts', 'ThemeContext.tsx'])
    );
    expect(payload.configFile).toBe('factory.json');
    expect(payload.expoCheck.hasExpo).toBe(true);

    expect(await fs.pathExists(path.join(dir, 'factory.json'))).toBe(true);
    expect(await fs.pathExists(path.join(dir, 'src/ui/factory.ts'))).toBe(true);
    expect(await fs.pathExists(path.join(dir, 'src/ui/ThemeContext.tsx'))).toBe(true);
    expect(await fs.pathExists(path.join(dir, 'src/ui/index.ts'))).toBe(true);

    // Local edits are preserved on re-init without --force
    const factoryFile = path.join(dir, 'src/ui/factory.ts');
    await fs.writeFile(factoryFile, '// custom theme\n', 'utf8');
    runCli('init -y -o src/ui --no-install', dir);
    expect(await fs.readFile(factoryFile, 'utf8')).toBe('// custom theme\n');

    // --force overwrites existing base files
    runCli('init -y -o src/ui --force --no-install', dir);
    expect(await fs.readFile(factoryFile, 'utf8')).not.toBe('// custom theme\n');
  });

  it('adds component + transitive internal deps and reports only missing Expo deps', async () => {
    const dir = path.join(TEMP_ROOT, 'add-transitive');
    await fs.ensureDir(dir);
    await fs.writeJson(path.join(dir, 'package.json'), {
      name: 'consumer-app',
      dependencies: {
        expo: '^58.0.0',
        react: '19.3.0',
        'react-native': '0.88.1',
        'react-native-reanimated': '4.7.1',
      },
    });

    const output = runCli('add button -o src/factory --no-install', dir);

    // Button + transitive Text + base files copied, test files excluded
    expect(await fs.pathExists(path.join(dir, 'src/factory/factory.ts'))).toBe(true);
    expect(await fs.pathExists(path.join(dir, 'src/factory/ThemeContext.tsx'))).toBe(true);
    expect(await fs.pathExists(path.join(dir, 'src/factory/Button/Button.tsx'))).toBe(true);
    expect(await fs.pathExists(path.join(dir, 'src/factory/Button/Button.test.tsx'))).toBe(false);
    expect(await fs.pathExists(path.join(dir, 'src/factory/Text/Text.tsx'))).toBe(true);

    // Barrel exports Button and Text
    const barrel = await fs.readFile(path.join(dir, 'src/factory/index.ts'), 'utf8');
    expect(barrel).toContain(`export * from './Button/Button';`);
    expect(barrel).toContain(`export * from './Text/Text';`);

    // Only missing native packages are listed (react-native-reanimated already installed)
    expect(output).toContain('npx expo install @shopify/react-native-skia expo-haptics');
    expect(output).not.toContain('npx expo install @shopify/react-native-skia expo-haptics react-native-reanimated');
  });

  it('includes rewritten test files and test-utils.tsx when --tests is passed', async () => {
    const dir = path.join(TEMP_ROOT, 'add-with-tests');
    await fs.ensureDir(dir);

    runCli('add button -o src/factory --tests --no-install', dir);

    const testFile = path.join(dir, 'src/factory/Button/Button.test.tsx');
    const testUtils = path.join(dir, 'src/factory/test-utils.tsx');
    expect(await fs.pathExists(testFile)).toBe(true);
    expect(await fs.pathExists(testUtils)).toBe(true);

    const testContent = await fs.readFile(testFile, 'utf8');
    expect(testContent).toContain(`from '../test-utils'`);
    const utilsContent = await fs.readFile(testUtils, 'utf8');
    expect(utilsContent).toContain(`from './ThemeContext'`);
  });

  it('fails with non-zero exit code for unknown components', () => {
    const dir = path.join(TEMP_ROOT, 'unknown-comp');
    fs.ensureDirSync(dir);

    let failed = false;
    try {
      runCli('add nonexistent-widget --no-install', dir);
    } catch {
      failed = true;
    }
    expect(failed).toBe(true);
  });

  it('runs doctor checks and reports healthy vs unhealthy setups', async () => {
    // Healthy setup on Factory repo itself
    const healthyJson = runCli('doctor --json', PROJECT_ROOT);
    const healthy = JSON.parse(healthyJson);
    expect(healthy.healthy).toBe(true);
    expect(healthy.errors).toBe(0);

    // Unhealthy setup: empty directory missing package.json and base files
    const brokenDir = path.join(TEMP_ROOT, 'doctor-broken');
    await fs.ensureDir(brokenDir);

    let failed = false;
    let stdout = '';
    try {
      runCli('doctor --json', brokenDir);
    } catch (error: unknown) {
      failed = true;
      stdout = String((error as { stdout?: Buffer | string }).stdout ?? '');
    }
    expect(failed).toBe(true);
    const report = JSON.parse(stdout);
    expect(report.healthy).toBe(false);
    expect(report.errors).toBeGreaterThan(0);
  });
});
