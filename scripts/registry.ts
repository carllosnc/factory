import fs from 'fs';
import path from 'path';
import type { ComponentEntry, RegistryManifest } from './types';

export function getPackageRoot(startDir: string = __dirname): string {
  let current = path.resolve(startDir);
  for (let i = 0; i < 6; i++) {
    const hasRegistry = fs.existsSync(path.join(current, 'registry.json'));
    const hasFactorySrc = fs.existsSync(path.join(current, 'src', 'factory'));
    if (hasRegistry && hasFactorySrc) {
      return current;
    }
    const parent = path.dirname(current);
    if (parent === current) break;
    current = parent;
  }

  // Fallback: locate directory containing src/factory + package.json
  current = path.resolve(startDir);
  for (let i = 0; i < 6; i++) {
    if (
      fs.existsSync(path.join(current, 'package.json')) &&
      fs.existsSync(path.join(current, 'src', 'factory'))
    ) {
      return current;
    }
    const parent = path.dirname(current);
    if (parent === current) break;
    current = parent;
  }

  return path.resolve(startDir, '..');
}

export function loadRegistry(rootDir?: string): RegistryManifest {
  const pkgRoot = rootDir ?? getPackageRoot();
  const registryPath = path.join(pkgRoot, 'registry.json');
  if (!fs.existsSync(registryPath)) {
    throw new Error(
      `Registry manifest not found at ${registryPath}. Run "bun run build:registry" first.`
    );
  }
  return JSON.parse(fs.readFileSync(registryPath, 'utf8')) as RegistryManifest;
}

function normalizeLookupToken(value: string): string {
  return value.trim().toLowerCase().replace(/[-_\s]+/g, '');
}

export function resolveComponentKey(
  manifest: RegistryManifest,
  query: string
): string | null {
  const lower = query.trim().toLowerCase();
  if (manifest.components[lower]) return lower;

  const compact = normalizeLookupToken(query);
  for (const [slug, entry] of Object.entries(manifest.components)) {
    if (
      slug.toLowerCase() === lower ||
      entry.name.toLowerCase() === lower ||
      entry.dir.toLowerCase() === lower ||
      normalizeLookupToken(slug) === compact ||
      normalizeLookupToken(entry.name) === compact ||
      normalizeLookupToken(entry.dir) === compact
    ) {
      return slug;
    }
  }

  return null;
}

export interface TransitiveResolution {
  keys: string[];
  missing: string[];
}

export function resolveTransitiveComponents(
  manifest: RegistryManifest,
  queries: string[]
): TransitiveResolution {
  const resolved: string[] = [];
  const visited = new Set<string>();
  const missing: string[] = [];

  const visit = (slug: string) => {
    if (visited.has(slug)) return;
    visited.add(slug);
    const entry = manifest.components[slug];
    if (!entry) return;
    for (const dep of entry.registryDependencies) {
      visit(dep);
    }
    resolved.push(slug);
  };

  for (const query of queries) {
    const key = resolveComponentKey(manifest, query);
    if (!key) {
      missing.push(query);
      continue;
    }
    visit(key);
  }

  return { keys: resolved, missing };
}

export function collectRequiredPackages(
  manifest: RegistryManifest,
  keys: string[]
): string[] {
  const pkgs = new Set<string>();
  for (const key of keys) {
    const entry = manifest.components[key];
    if (!entry) continue;
    for (const dep of entry.dependencies) {
      pkgs.add(dep);
    }
  }
  return Array.from(pkgs).sort((a, b) => a.localeCompare(b));
}

export function getComponentFiles(
  entry: ComponentEntry,
  includeTests = false
): string[] {
  return includeTests ? [...entry.files, ...entry.testFiles] : [...entry.files];
}
