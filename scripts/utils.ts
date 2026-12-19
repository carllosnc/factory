import fs from 'fs-extra';
import path from 'path';
import type { FactoryConfig, ProjectInfo, RegistryManifest } from './types';

export const CONFIG_FILE = 'factory.json';

export function normalizeDirPath(rawPath: string): string {
  const cleaned = rawPath
    .trim()
    .replace(/\\/g, '/')
    .replace(/^\.\/+/, '')
    .replace(/\/+$/, '');
  return cleaned === '.' ? '' : cleaned;
}

export function toPosixRelative(fromDir: string, toDir: string): string {
  let rel = path.relative(fromDir, toDir).replace(/\\/g, '/');
  if (!rel) return '.';
  if (!rel.startsWith('.')) {
    rel = `./${rel}`;
  }
  return rel;
}

export async function loadConfig(cwd: string = process.cwd()): Promise<FactoryConfig | null> {
  const configPath = path.resolve(cwd, CONFIG_FILE);
  if (!(await fs.pathExists(configPath))) return null;
  try {
    const parsed = (await fs.readJson(configPath)) as Partial<FactoryConfig>;
    if (!parsed || typeof parsed.componentsDir !== 'string') return null;
    return {
      componentsDir: normalizeDirPath(parsed.componentsDir),
      ...(parsed.baseDir ? { baseDir: normalizeDirPath(parsed.baseDir) } : {}),
    };
  } catch {
    return null;
  }
}

export async function saveConfig(
  config: FactoryConfig,
  cwd: string = process.cwd()
): Promise<void> {
  const normalized: FactoryConfig = {
    componentsDir: normalizeDirPath(config.componentsDir),
    ...(config.baseDir && normalizeDirPath(config.baseDir) !== normalizeDirPath(config.componentsDir)
      ? { baseDir: normalizeDirPath(config.baseDir) }
      : {}),
  };
  await fs.writeJson(path.resolve(cwd, CONFIG_FILE), normalized, { spaces: 2 });
}

export async function readPackageJson(
  cwd: string = process.cwd()
): Promise<Record<string, unknown> | null> {
  const pkgPath = path.resolve(cwd, 'package.json');
  if (!(await fs.pathExists(pkgPath))) return null;
  try {
    return (await fs.readJson(pkgPath)) as Record<string, unknown>;
  } catch {
    return null;
  }
}

export async function getProjectInfo(cwd: string = process.cwd()): Promise<ProjectInfo> {
  const hasSrc = await fs.pathExists(path.resolve(cwd, 'src'));
  const hasApp =
    (await fs.pathExists(path.resolve(cwd, 'app'))) ||
    (await fs.pathExists(path.resolve(cwd, 'src', 'app')));
  const pkg = await readPackageJson(cwd);
  const deps = {
    ...((pkg?.dependencies as Record<string, string> | undefined) ?? {}),
    ...((pkg?.devDependencies as Record<string, string> | undefined) ?? {}),
  };

  const hasAppJson =
    (await fs.pathExists(path.resolve(cwd, 'app.json'))) ||
    (await fs.pathExists(path.resolve(cwd, 'app.config.js'))) ||
    (await fs.pathExists(path.resolve(cwd, 'app.config.ts')));

  return {
    hasSrc,
    hasApp,
    hasPackageJson: pkg !== null,
    hasExpo: Boolean(deps.expo) || hasAppJson,
    hasReactNative: Boolean(deps['react-native']),
  };
}

export function getDefaultComponentsDir(info: ProjectInfo): string {
  return info.hasSrc ? 'src/factory' : 'factory';
}

export function getPackageManager(cwd: string = process.cwd()): 'bun' | 'pnpm' | 'yarn' | 'npm' {
  if (
    fs.existsSync(path.resolve(cwd, 'bun.lock')) ||
    fs.existsSync(path.resolve(cwd, 'bun.lockb'))
  ) {
    return 'bun';
  }
  if (fs.existsSync(path.resolve(cwd, 'pnpm-lock.yaml'))) return 'pnpm';
  if (fs.existsSync(path.resolve(cwd, 'yarn.lock'))) return 'yarn';
  if (fs.existsSync(path.resolve(cwd, 'package-lock.json'))) return 'npm';
  return 'npm';
}

export async function getInstalledPackages(cwd: string = process.cwd()): Promise<Set<string>> {
  const pkg = await readPackageJson(cwd);
  if (!pkg) return new Set();
  const deps = {
    ...((pkg.dependencies as Record<string, string> | undefined) ?? {}),
    ...((pkg.devDependencies as Record<string, string> | undefined) ?? {}),
    ...((pkg.peerDependencies as Record<string, string> | undefined) ?? {}),
  };
  return new Set(Object.keys(deps));
}

export async function getMissingDependencies(
  deps: string[],
  cwd: string = process.cwd()
): Promise<string[]> {
  if (deps.length === 0) return [];
  const installed = await getInstalledPackages(cwd);
  if (installed.size === 0 && !(await fs.pathExists(path.resolve(cwd, 'package.json')))) {
    return [...deps];
  }
  return deps.filter((dep) => !installed.has(dep));
}

export function formatExpoInstallCommand(missingDeps: string[]): string {
  return `npx expo install ${missingDeps.join(' ')}`;
}

export function formatPackageInstallCommand(
  missingDeps: string[],
  options: { useExpo?: boolean; cwd?: string } = {}
): string {
  if (options.useExpo !== false) {
    return formatExpoInstallCommand(missingDeps);
  }
  const pm = getPackageManager(options.cwd);
  const subcmd = pm === 'npm' ? 'install' : 'add';
  return `${pm} ${subcmd} ${missingDeps.join(' ')}`;
}

export interface RewriteImportOptions {
  isTestFile?: boolean;
  componentDirAbs?: string;
  baseDirAbs?: string;
  outputDirAbs?: string;
}

export function rewriteRelativeImports(
  content: string,
  options: RewriteImportOptions = {}
): string {
  let result = content;

  if (options.isTestFile) {
    result = result.replace(
      /(from\s+['"])\.\.\/\.\.\/test-utils(['"])/g,
      '$1../test-utils$2'
    );
  }

  if (
    options.componentDirAbs &&
    options.baseDirAbs &&
    options.outputDirAbs &&
    path.resolve(options.baseDirAbs) !== path.resolve(options.outputDirAbs)
  ) {
    const relBase = toPosixRelative(options.componentDirAbs, options.baseDirAbs);
    result = result.replace(
      /(from\s+['"])\.\.\/(factory|ThemeContext)(['"])/g,
      `$1${relBase}/$2$3`
    );
  }

  return result;
}

export async function copyBaseFiles(
  packageRoot: string,
  targetBaseDir: string,
  manifest: RegistryManifest,
  options: { force?: boolean } = {}
): Promise<{ copied: string[]; kept: string[] }> {
  await fs.ensureDir(targetBaseDir);
  const copied: string[] = [];
  const kept: string[] = [];

  for (const relFile of manifest.baseFiles) {
    const sourcePath = path.resolve(packageRoot, relFile);
    const fileName = path.basename(relFile);
    const targetPath = path.join(targetBaseDir, fileName);

    if (!(await fs.pathExists(sourcePath))) {
      throw new Error(`Base file not found in package: ${sourcePath}`);
    }

    const exists = await fs.pathExists(targetPath);
    if (exists && !options.force) {
      kept.push(fileName);
      continue;
    }

    await fs.copy(sourcePath, targetPath);
    copied.push(fileName);
  }

  return { copied, kept };
}

export async function copyTestUtilsFile(
  packageRoot: string,
  targetOutputDir: string,
  options: { force?: boolean; baseDirAbs?: string } = {}
): Promise<'copied' | 'kept' | 'skipped'> {
  const targetPath = path.join(targetOutputDir, 'test-utils.tsx');
  if (!options.force && (await fs.pathExists(targetPath))) {
    return 'kept';
  }

  const baseRel = options.baseDirAbs
    ? toPosixRelative(targetOutputDir, options.baseDirAbs)
    : '.';
  const themeImport = baseRel === '.' ? './ThemeContext' : `${baseRel}/ThemeContext`;

  const sourcePath = path.resolve(packageRoot, 'src', 'test-utils.tsx');
  let content: string;
  if (await fs.pathExists(sourcePath)) {
    content = (await fs.readFile(sourcePath, 'utf8')).replace(
      /(from\s+['"])\.\/factory\/ThemeContext(['"])/g,
      `$1${themeImport}$2`
    );
  } else {
    content = [
      `import React from 'react';`,
      `import { render, RenderOptions } from '@testing-library/react-native';`,
      `import { ThemeProvider } from '${themeImport}';`,
      ``,
      `const AllTheProviders = ({ children }: { children: React.ReactNode }) => (`,
      `  <ThemeProvider>{children}</ThemeProvider>`,
      `);`,
      ``,
      `const renderWithTheme = (`,
      `  ui: React.ReactElement,`,
      `  options?: Omit<RenderOptions, 'wrapper'>`,
      `) => render(ui, { wrapper: AllTheProviders, ...options });`,
      ``,
      `export * from '@testing-library/react-native';`,
      `export { renderWithTheme as render };`,
      ``,
    ].join('\n');
  }

  await fs.ensureDir(targetOutputDir);
  await fs.writeFile(targetPath, content, 'utf8');
  return 'copied';
}

export async function updateRootBarrelFile(
  outputDirAbs: string,
  manifest: RegistryManifest,
  options: { baseDirAbs?: string } = {}
): Promise<string> {
  await fs.ensureDir(outputDirAbs);
  const barrelPath = path.join(outputDirAbs, 'index.ts');
  const baseDirAbs = options.baseDirAbs ?? outputDirAbs;

  const baseExports: string[] = [];
  const relBase = toPosixRelative(outputDirAbs, baseDirAbs);
  const basePrefix = relBase === '.' ? '.' : relBase;

  if (await fs.pathExists(path.join(baseDirAbs, 'factory.ts'))) {
    baseExports.push(`export * from '${basePrefix}/factory';`);
  }
  if (await fs.pathExists(path.join(baseDirAbs, 'ThemeContext.tsx'))) {
    baseExports.push(`export * from '${basePrefix}/ThemeContext';`);
  }

  const componentExports = new Set<string>();
  for (const entry of Object.values(manifest.components)) {
    const compDir = path.join(outputDirAbs, entry.dir);
    if (!(await fs.pathExists(compDir))) continue;

    for (const exportPath of entry.exports) {
      const normalized = exportPath.replace(/^\.\//, '');
      const tsFile = path.join(outputDirAbs, `${normalized}.ts`);
      const tsxFile = path.join(outputDirAbs, `${normalized}.tsx`);
      if ((await fs.pathExists(tsFile)) || (await fs.pathExists(tsxFile))) {
        componentExports.add(`export * from '${exportPath}';`);
      }
    }
  }

  // Preserve custom user exports that are not managed Factory exports
  const customExports: string[] = [];
  if (await fs.pathExists(barrelPath)) {
    const existing = await fs.readFile(barrelPath, 'utf8');
    const managedSet = new Set([...baseExports, ...componentExports]);
    for (const rawLine of existing.split(/\r?\n/)) {
      const line = rawLine.trim();
      if (!line || managedSet.has(line)) continue;
      // Avoid duplicating older base exports
      if (/^export\s+\*\s+from\s+['"].*\/(factory|ThemeContext)['"];?$/.test(line)) continue;
      customExports.push(line);
    }
  }

  const lines = [
    ...baseExports,
    ...Array.from(componentExports).sort((a, b) => a.localeCompare(b)),
    ...customExports,
  ];

  await fs.writeFile(barrelPath, lines.join('\n') + '\n', 'utf8');
  return barrelPath;
}
