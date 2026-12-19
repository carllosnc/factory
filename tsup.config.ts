import { defineConfig } from 'tsup';

export default defineConfig({
  entry: {
    cli: 'scripts/cli.ts',
  },
  format: ['cjs'],
  platform: 'node',
  target: 'node18',
  outDir: 'exec',
  clean: true,
  minify: true,
  noExternal: ['commander', 'chalk', 'ora', 'fs-extra', 'enquirer'],
});
