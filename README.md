![Factory — High-Performance React Native Design System](./assets/hero-banner.png)

# Factory

**Skia and Reanimated UI components for React Native, copied directly into your project.**

Factory is a React Native and Expo design system built on React Native Skia, Reanimated, and Gesture Handler. Add only the components you need with a lightweight CLI so the source code lives in your repository, compiles natively with your app's Metro and Babel setup, and stays free of `node_modules` worklet version clashes.

## Why Factory

- **You own the source code:** Components copy straight into your project (like shadcn/ui), making theme, spacing, and animation tweaks effortless.
- **No native dependency lock-in:** Only install the extra Expo/React Native packages required by the components you choose.
- **60/120 FPS graphics and motion:** React Native Skia handles crisp custom drawing while Reanimated and Gesture Handler drive fluid touch interactions and haptics.
- **Light and dark theming built in:** Semantic color tokens (`primary`, `success`, `warning`, `error`, `base`), spacing, radii, and typography live in one editable file (`factory.ts`).
- **Accessible and tested:** Semantic accessibility roles and states plus Jest + React Native Testing Library coverage across the entire library.

## Quick Start (CLI)

### 1. Initialize Factory in your Expo / React Native project

```bash
bunx @carllosnc/factory init
# or
npx @carllosnc/factory init
```

This creates `factory.json` and copies the base design tokens (`factory.ts`), `ThemeContext.tsx`, and `index.ts` into `src/factory/` (customizable with `--output`).

### 2. Add the components you need

```bash
# Add individual components (automatically includes internal dependencies)
bunx @carllosnc/factory add button modal select

# Add every component in the registry
bunx @carllosnc/factory add --all

# Preview required native packages without auto-installing
bunx @carllosnc/factory add bottom-sheet --no-install

# Include Jest unit tests (*.test.tsx)
bunx @carllosnc/factory add button --tests
```

### 3. Inspect and verify your setup

```bash
bunx @carllosnc/factory list          # List all available components
bunx @carllosnc/factory info select   # Inspect files, internal deps, and peer packages
bunx @carllosnc/factory doctor        # Check Expo/RN deps, Babel Reanimated plugin, and files
```

Full CLI reference: [docs/CLI.md](./docs/CLI.md).

### 4. Wrap your app and use a component

```tsx
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { ThemeProvider, ToastProvider, Button } from './src/factory';

export default function App() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <ThemeProvider>
        <ToastProvider>
          <Button title="Continue" onPress={() => console.log('Pressed')} />
        </ToastProvider>
      </ThemeProvider>
    </GestureHandlerRootView>
  );
}
```

Ensure `babel.config.js` includes `'react-native-reanimated/plugin'` as the **last** plugin.

## Component Library (32 UI Components + Transitions)

| Category | Components |
| :--- | :--- |
| **Navigation** | `BottomBar`, `Drawer`, `Header`, `Tabs`, `IOSTransition` |
| **Layout & Surfaces** | `Accordion` (`AccordionGroup`), `Card`, `Divider`, `EmptyState`, `ListTile` (`ListTileGroup`, `ListTileIcon`), `Page` |
| **Controls & Forms** | `Button`, `Checkbox`, `Chip`, `IconButton`, `Input`, `OtpInput`, `Radio`, `SearchBar`, `SegmentedControl`, `Select`, `Slider`, `Switch` |
| **Feedback & Display** | `Alert`, `Avatar` (`AvatarGroup`), `Badge`, `BottomSheet`, `Modal`, `ProgressBar` (`CircularProgress`), `Skeleton` (`SkeletonText`), `Spinner` (`LoadingOverlay`), `Text`, `Toast` (`ToastProvider`) |

## Running the Local Showcase App

```bash
bun install
bun run start     # Expo dev server
bun run android   # Android native build
bun run ios       # iOS native build
bun run web       # Web preview
```

## Development & Verification

```bash
bun run typecheck   # TypeScript strict check
bun run test        # Jest unit test suite
bun run build:cli   # Regenerate registry.json and build exec/cli.js
```

## License

[MIT](./LICENSE)
