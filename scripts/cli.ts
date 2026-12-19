#!/usr/bin/env node
import { Command } from 'commander';
import {
  handleAdd,
  handleDoctor,
  handleInfo,
  handleInit,
  handleList,
} from './commands';

const program = new Command();

program
  .name('factory')
  .description(
    'Factory CLI - Copy-paste React Native / Expo / Skia / Reanimated UI components'
  )
  .version('0.0.1');

program
  .command('init')
  .description(
    'Initialize Factory in your project (copies factory.ts, ThemeContext.tsx, index.ts, and factory.json)'
  )
  .option('-y, --yes', 'Accept all defaults without prompting')
  .option('-o, --output <dir>', 'Directory to store Factory files')
  .option('-c, --components-dir <dir>', 'Alias for --output')
  .option('-f, --force', 'Overwrite existing Factory base files')
  .option('--no-install', 'Skip installing dependencies')
  .option('--json', 'Output initialization result as JSON')
  .action(handleInit);

program
  .command('add')
  .description('Add one or more Factory components to your project')
  .argument('[components...]', 'Components to add')
  .option('-a, --all', 'Add all available components in the registry')
  .option('-o, --output <dir>', 'Output directory (defaults to factory.json or smart detection)')
  .option('--no-install', 'Print npx expo install command instead of installing automatically')
  .option('-f, --force', 'Overwrite existing component files')
  .option('-t, --tests', 'Include component test files (*.test.tsx) and test-utils.tsx')
  .option('--json', 'Output add result as JSON')
  .action(handleAdd);

program
  .command('list')
  .description('List all available components in the Factory registry')
  .option('--installed', 'Show only components installed in the current project')
  .option('--json', 'Output component list as JSON')
  .action(handleList);

program
  .command('info')
  .description('Show component files, internal dependencies, native packages, and props')
  .argument('<component>', 'Component slug or name to inspect')
  .option('--json', 'Output component metadata as JSON')
  .action(handleInfo);

program
  .command('doctor')
  .description('Check Expo/React Native config, Babel Reanimated plugin, and Factory files')
  .option('--json', 'Output diagnostics report as JSON')
  .action(handleDoctor);

program.parseAsync();
