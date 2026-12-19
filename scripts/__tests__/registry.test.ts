/** @jest-environment node */
import fs from 'fs';
import path from 'path';
import {
  buildRegistryManifest,
  extractPackageName,
  parseImports,
  toKebabSlug,
} from '../generate-registry';
import {
  collectRequiredPackages,
  getComponentFiles,
  loadRegistry,
  resolveComponentKey,
  resolveTransitiveComponents,
} from '../registry';

const PROJECT_ROOT = path.resolve(__dirname, '../..');
const FACTORY_DIR = path.resolve(PROJECT_ROOT, 'src/factory');

describe('Factory Component Registry', () => {
  const manifest = loadRegistry(PROJECT_ROOT);

  it('matches the live scan of src/factory (registry.json is up to date)', () => {
    const live = buildRegistryManifest(PROJECT_ROOT);
    expect(manifest).toEqual(live);
  });

  it('ensures every base file, source file, and test file listed in registry.json exists on disk', () => {
    for (const baseFile of manifest.baseFiles) {
      expect(fs.existsSync(path.resolve(PROJECT_ROOT, baseFile))).toBe(true);
    }

    for (const [slug, comp] of Object.entries(manifest.components)) {
      expect(comp.files.length).toBeGreaterThan(0);
      for (const file of [...comp.files, ...comp.testFiles]) {
        const exists = fs.existsSync(path.resolve(PROJECT_ROOT, file));
        expect(exists).toBe(true);
        if (!exists) {
          throw new Error(`Missing file "${file}" for component "${slug}"`);
        }
      }
    }
  });

  it('registers every TypeScript file inside src/factory component folders', () => {
    const registered = new Set<string>(manifest.baseFiles);
    registered.add('src/factory/index.ts');
    registered.add('src/factory/ThemeContext.test.tsx');
    for (const comp of Object.values(manifest.components)) {
      for (const file of [...comp.files, ...comp.testFiles]) {
        registered.add(file);
      }
    }

    const unregistered: string[] = [];
    const walk = (dir: string) => {
      for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
        const full = path.join(dir, entry.name);
        if (entry.isDirectory()) {
          walk(full);
        } else if (/\.(ts|tsx)$/.test(entry.name)) {
          const rel = path.relative(PROJECT_ROOT, full).replace(/\\/g, '/');
          if (!registered.has(rel)) unregistered.push(rel);
        }
      }
    };

    walk(FACTORY_DIR);
    expect(unregistered).toEqual([]);
  });

  it('keeps registryDependencies valid and acyclic', () => {
    const state = new Map<string, 'visiting' | 'done'>();
    const cycles: string[] = [];

    const visit = (slug: string, chain: string[]) => {
      const status = state.get(slug);
      if (status === 'done') return;
      if (status === 'visiting') {
        cycles.push([...chain, slug].join(' -> '));
        return;
      }

      state.set(slug, 'visiting');
      const entry = manifest.components[slug];
      expect(entry).toBeDefined();
      for (const dep of entry.registryDependencies) {
        expect(manifest.components[dep]).toBeDefined();
        visit(dep, [...chain, slug]);
      }
      state.set(slug, 'done');
    };

    for (const slug of Object.keys(manifest.components)) {
      visit(slug, []);
    }

    expect(cycles).toEqual([]);
  });

  it('covers every relative and external import in component source files', () => {
    const corePeers = new Set(['react', 'react-native']);

    for (const [slug, comp] of Object.entries(manifest.components)) {
      const { keys: closure } = resolveTransitiveComponents(manifest, [slug]);
      const allowedDirs = new Set(closure.map((k) => manifest.components[k].dir));
      const declaredDeps = new Set(comp.dependencies);

      for (const relFile of comp.files) {
        const absFile = path.resolve(PROJECT_ROOT, relFile);
        const source = fs.readFileSync(absFile, 'utf8');
        const imports = parseImports(source);

        for (const spec of imports) {
          if (spec.startsWith('.')) {
            const base = path.resolve(path.dirname(absFile), spec);
            const resolved = [base, `${base}.ts`, `${base}.tsx`].find(
              (c) => fs.existsSync(c) && fs.statSync(c).isFile()
            );
            if (!resolved) continue;
            const relToFactory = path.relative(FACTORY_DIR, resolved).replace(/\\/g, '/');
            if (relToFactory === 'factory.ts' || relToFactory === 'ThemeContext.tsx') {
              expect(comp.baseDependencies).toContain(relToFactory);
            } else {
              const targetDir = relToFactory.split('/')[0];
              expect(allowedDirs.has(targetDir)).toBe(true);
            }
          } else {
            const pkgName = extractPackageName(spec);
            if (!corePeers.has(pkgName)) {
              expect(declaredDeps.has(pkgName)).toBe(true);
            }
          }
        }
      }
    }
  });

  it('resolves component slugs, PascalCase names, compact names, and aliases', () => {
    expect(resolveComponentKey(manifest, 'button')).toBe('button');
    expect(resolveComponentKey(manifest, 'Button')).toBe('button');
    expect(resolveComponentKey(manifest, 'bottom-sheet')).toBe('bottom-sheet');
    expect(resolveComponentKey(manifest, 'BottomSheet')).toBe('bottom-sheet');
    expect(resolveComponentKey(manifest, 'bottomsheet')).toBe('bottom-sheet');
    expect(resolveComponentKey(manifest, 'transitions')).toBe('ios-transition');
    expect(resolveComponentKey(manifest, 'does-not-exist')).toBeNull();
  });

  it('resolves transitive internal dependencies and aggregates native packages', () => {
    // Radio imports ../Checkbox/Checkbox.styles and ../Text/Text
    const radioRes = resolveTransitiveComponents(manifest, ['radio']);
    expect(radioRes.missing).toEqual([]);
    expect(radioRes.keys).toEqual(expect.arrayContaining(['radio', 'checkbox', 'text']));

    const radioPkgs = collectRequiredPackages(manifest, radioRes.keys);
    expect(radioPkgs).toEqual(
      expect.arrayContaining([
        '@expo/vector-icons',
        'expo-haptics',
        'react-native-reanimated',
      ])
    );

    // Button imports ../Text/Text and uses Skia + Reanimated + Haptics
    const buttonRes = resolveTransitiveComponents(manifest, ['button']);
    expect(buttonRes.keys).toEqual(expect.arrayContaining(['button', 'text']));
    const buttonPkgs = collectRequiredPackages(manifest, buttonRes.keys);
    expect(buttonPkgs).toEqual([
      '@shopify/react-native-skia',
      'expo-haptics',
      'react-native-reanimated',
    ]);

    // Excludes test files by default, includes them with includeTests = true
    const buttonEntry = manifest.components.button;
    expect(getComponentFiles(buttonEntry, false).some((f) => f.includes('.test.'))).toBe(
      false
    );
    expect(getComponentFiles(buttonEntry, true).some((f) => f.includes('.test.'))).toBe(
      true
    );
  });

  it('converts directory names to kebab-case slugs consistently', () => {
    expect(toKebabSlug('BottomSheet')).toBe('bottom-sheet');
    expect(toKebabSlug('IconButton')).toBe('icon-button');
    expect(toKebabSlug('ListTile')).toBe('list-tile');
    expect(toKebabSlug('transitions')).toBe('ios-transition');
  });
});
