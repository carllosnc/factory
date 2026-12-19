import fs from 'fs';
import path from 'path';
import type { ComponentEntry, RegistryManifest } from './types';

const BASE_FILES = ['src/factory/factory.ts', 'src/factory/ThemeContext.tsx'] as const;
const CORE_PEER_PACKAGES = new Set(['react', 'react-native']);

const IMPORT_RE = /(?:import\s+(?:type\s+)?[\s\S]*?\s+from\s+|export\s+(?:type\s+)?[\s\S]*?\s+from\s+|import\s*\(|require\s*\()\s*['"]([^'"]+)['"]/g;

export function toKebabSlug(dirName: string): string {
  if (dirName === 'transitions') return 'ios-transition';
  return dirName
    .replace(/([a-z0-9])([A-Z])/g, '$1-$2')
    .replace(/[_\s]+/g, '-')
    .toLowerCase();
}

export function toDisplayName(dirName: string): string {
  if (dirName === 'transitions') return 'IOSTransition';
  return dirName;
}

export function extractPackageName(specifier: string): string {
  if (specifier.startsWith('@')) {
    const [scope, pkg] = specifier.split('/');
    return pkg ? `${scope}/${pkg}` : specifier;
  }
  return specifier.split('/')[0];
}

export function parseImports(source: string): string[] {
  const results: string[] = [];
  for (const match of source.matchAll(IMPORT_RE)) {
    const spec = match[1];
    if (spec) results.push(spec);
  }
  return results;
}

function parseRootIndexExports(indexContent: string): Map<string, string[]> {
  const byDir = new Map<string, string[]>();
  const exportRe = /export\s+\*\s+from\s+['"](\.\/([^/'"]+)\/[^'"]+)['"]/g;

  for (const match of indexContent.matchAll(exportRe)) {
    const exportPath = match[1];
    const dirName = match[2];
    const existing = byDir.get(dirName) ?? [];
    if (!existing.includes(exportPath)) {
      existing.push(exportPath);
    }
    byDir.set(dirName, existing);
  }

  return byDir;
}

function walkFiles(dir: string): string[] {
  const results: string[] = [];
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  for (const entry of entries) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...walkFiles(full));
    } else if (entry.isFile()) {
      results.push(full);
    }
  }
  return results;
}

export function buildRegistryManifest(projectRoot: string): RegistryManifest {
  const pkgPath = path.join(projectRoot, 'package.json');
  const pkg = JSON.parse(fs.readFileSync(pkgPath, 'utf8')) as {
    name?: string;
    version?: string;
  };

  const factoryRoot = path.join(projectRoot, 'src', 'factory');
  const indexPath = path.join(factoryRoot, 'index.ts');
  const indexExports = fs.existsSync(indexPath)
    ? parseRootIndexExports(fs.readFileSync(indexPath, 'utf8'))
    : new Map<string, string[]>();

  const subdirs = fs
    .readdirSync(factoryRoot, { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .map((entry) => entry.name)
    .sort((a, b) => a.localeCompare(b));

  const dirToSlug = new Map<string, string>();
  for (const dirName of subdirs) {
    dirToSlug.set(dirName, toKebabSlug(dirName));
  }

  const components: Record<string, ComponentEntry> = {};

  for (const dirName of subdirs) {
    const slug = dirToSlug.get(dirName)!;
    const compDir = path.join(factoryRoot, dirName);
    const allAbsFiles = walkFiles(compDir).sort((a, b) => a.localeCompare(b));

    const sourceFiles: string[] = [];
    const testFiles: string[] = [];

    for (const absFile of allAbsFiles) {
      const rel = path.relative(projectRoot, absFile).replace(/\\/g, '/');
      if (/\.(test|spec)\.(ts|tsx)$/.test(rel)) {
        testFiles.push(rel);
      } else if (/\.(ts|tsx)$/.test(rel)) {
        sourceFiles.push(rel);
      }
    }

    const baseDeps = new Set<string>();
    const regDeps = new Set<string>();
    const pkgDeps = new Set<string>();

    for (const relFile of sourceFiles) {
      const absFile = path.join(projectRoot, relFile);
      const content = fs.readFileSync(absFile, 'utf8');
      const specifiers = parseImports(content);

      for (const spec of specifiers) {
        if (spec.startsWith('.')) {
          const base = path.resolve(path.dirname(absFile), spec);
          const resolved = [
            base,
            `${base}.ts`,
            `${base}.tsx`,
            path.join(base, 'index.ts'),
            path.join(base, 'index.tsx'),
          ].find((candidate) => fs.existsSync(candidate) && fs.statSync(candidate).isFile());

          if (!resolved) continue;

          const relToFactory = path.relative(factoryRoot, resolved).replace(/\\/g, '/');
          if (relToFactory === 'factory.ts' || relToFactory === 'ThemeContext.tsx') {
            baseDeps.add(relToFactory);
          } else {
            const targetDir = relToFactory.split('/')[0];
            if (targetDir && targetDir !== dirName && dirToSlug.has(targetDir)) {
              regDeps.add(dirToSlug.get(targetDir)!);
            }
          }
        } else {
          const pkgName = extractPackageName(spec);
          if (!CORE_PEER_PACKAGES.has(pkgName)) {
            pkgDeps.add(pkgName);
          }
        }
      }
    }

    const defaultExports = indexExports.get(dirName) ??
      sourceFiles
        .filter((f) => !f.endsWith('.styles.ts'))
        .map((f) => `./${path.relative(factoryRoot, path.join(projectRoot, f)).replace(/\\/g, '/').replace(/\.(ts|tsx)$/, '')}`);

    components[slug] = {
      name: toDisplayName(dirName),
      dir: dirName,
      files: sourceFiles,
      testFiles,
      baseDependencies: Array.from(baseDeps).sort((a, b) => a.localeCompare(b)),
      registryDependencies: Array.from(regDeps).sort((a, b) => a.localeCompare(b)),
      dependencies: Array.from(pkgDeps).sort((a, b) => a.localeCompare(b)),
      exports: defaultExports,
    };
  }

  // Sort component keys alphabetically for deterministic diffs
  const sortedComponents: Record<string, ComponentEntry> = {};
  for (const key of Object.keys(components).sort((a, b) => a.localeCompare(b))) {
    sortedComponents[key] = components[key];
  }

  return {
    $schema: 'factory-registry/v1',
    name: pkg.name ?? '@carllosnc/factory',
    version: pkg.version ?? '0.0.1',
    baseFiles: [...BASE_FILES],
    components: sortedComponents,
  };
}

export function writeRegistryManifest(projectRoot: string): RegistryManifest {
  const manifest = buildRegistryManifest(projectRoot);
  const outPath = path.join(projectRoot, 'registry.json');
  fs.writeFileSync(outPath, JSON.stringify(manifest, null, 2) + '\n', 'utf8');
  return manifest;
}

if (require.main === module) {
  const root = path.resolve(__dirname, '..');
  const manifest = writeRegistryManifest(root);
  const count = Object.keys(manifest.components).length;
  console.log(`Generated registry.json with ${count} components.`);
}
