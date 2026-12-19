# Factory CLI

Factory ships as a copy-paste component library for React Native and Expo. Instead of locking your UI inside a black-box `node_modules` package, the Factory CLI copies component source files directly into your project so you own and customize every line.

## Quick Start

### 1. Initialize Factory

```bash
npx @carllosnc/factory init
# or with Bun
bunx @carllosnc/factory init
```

This creates:

- `src/factory/factory.ts` (design tokens: colors, spacing, radii, typography, button sizes)
- `src/factory/ThemeContext.tsx` (`ThemeProvider` and `useTheme` hook with light/dark mode)
- `src/factory/index.ts` (barrel exports)
- `factory.json` (project CLI configuration)

It also checks your `package.json` for Expo, React Native, and common native packages.

### 2. Wrap Your App

Wrap your root layout with `ThemeProvider` (and `GestureHandlerRootView` if using gesture-driven components such as `BottomSheet`, `Drawer`, or `Slider`):

```tsx
import 'react-native-gesture-handler';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { ThemeProvider } from './src/factory';

export default function App() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <ThemeProvider>
        {/* Your app screens */}
      </ThemeProvider>
    </GestureHandlerRootView>
  );
}
```

### 3. Add Components

```bash
npx @carllosnc/factory add button
# Add multiple components at once
npx @carllosnc/factory add button input modal toast
# Add every component in the registry
npx @carllosnc/factory add --all
```

When you run `add`:

1. Requested components and any transitive internal Factory dependencies (for example, `button` pulls `text`, and `radio` pulls `checkbox` + `text`) are copied into your configured directory.
2. Base files (`factory.ts` and `ThemeContext.tsx`) are ensured if missing.
3. `<output>/index.ts` is updated with exports for the installed components.
4. Only the **missing** Expo/React Native native packages required by those components are installed via `npx expo install ...` (or printed when `--no-install` is passed).

### 4. Verify Your Setup

```bash
npx @carllosnc/factory doctor
```

Checks `package.json`, `factory.json`, base files, installed component internal dependencies, required native packages, and `babel.config.js` (`react-native-reanimated/plugin` presence and ordering).

---

## Commands

### `factory init`

Initialize Factory base files and `factory.json`.

| Flag | Description |
| --- | --- |
| `-y, --yes` | Accept defaults without interactive prompts |
| `-o, --output <dir>` | Directory to store Factory files (defaults to `src/factory` or `factory`) |
| `-c, --components-dir <dir>` | Alias for `--output` |
| `-f, --force` | Overwrite existing `factory.ts` and `ThemeContext.tsx` |
| `--no-install` | Skip dependency install prompts |
| `--json` | Output initialization summary as JSON |

### `factory add [components...]`

Add one or more components and their transitive internal Factory dependencies.

| Flag | Description |
| --- | --- |
| `-a, --all` | Add all components in the registry |
| `-o, --output <dir>` | Override output directory from `factory.json` |
| `--no-install` | Print the exact `npx expo install ...` command instead of running it |
| `-f, --force` | Overwrite existing local component files |
| `-t, --tests` | Also copy component unit tests (`*.test.tsx`) and `test-utils.tsx` |
| `--json` | Output result payload as JSON |

Component arguments match slugs (`bottom-sheet`), PascalCase names (`BottomSheet`), or compact names (`bottomsheet`).

### `factory list`

List every component in the Factory registry along with install status, internal dependencies, and native package requirements.

| Flag | Description |
| --- | --- |
| `--installed` | Show only components already present in your project |
| `--json` | Output registry list as JSON |

### `factory info <component>`

Inspect a component's source files, optional test files, internal Factory dependencies, required native packages, exact `npx expo install` command, exports, and TypeScript Props definitions.

| Flag | Description |
| --- | --- |
| `--json` | Output full component metadata as JSON |

### `factory doctor`

Run diagnostics against your project setup:

- `package.json` (`react`, `react-native`, `expo`)
- `babel.config.js` (`react-native-reanimated/plugin` / `react-native-worklets/plugin`, verifying it is listed last)
- `factory.json` and base files (`factory.ts`, `ThemeContext.tsx`)
- Transitive internal component dependencies and missing native packages for installed components

| Flag | Description |
| --- | --- |
| `--json` | Output structured diagnostic report as JSON |

---

## Configuration (`factory.json`)

Created by `factory init` at your project root:

```json
{
  "componentsDir": "src/factory"
}
```

If you move base files (`factory.ts` and `ThemeContext.tsx`) to a separate folder, you can optionally specify `"baseDir"` in `factory.json`, and `factory add` will automatically rewrite relative imports for copied components.

---

## Babel & Reanimated Setup

Most animated Factory components require `react-native-reanimated`. Make sure your `babel.config.js` includes the Reanimated plugin as the **last** item in `plugins`:

```js
module.exports = function (api) {
  api.cache(true);
  return {
    presets: ['babel-preset-expo'],
    plugins: ['react-native-reanimated/plugin'],
  };
};
```

---

## Available Components (21)

| Slug | Component | Internal Deps | Native Packages |
| --- | --- | --- | --- |
| `accordion` | Accordion | `text` | `@expo/vector-icons`, `expo-haptics`, `react-native-reanimated` |
| `bottom-bar` | BottomBar | — | `@expo/vector-icons`, `expo-haptics`, `react-native-reanimated`, `react-native-safe-area-context` |
| `bottom-sheet` | BottomSheet | — | `react-native-gesture-handler`, `react-native-reanimated` |
| `button` | Button | `text` | `@shopify/react-native-skia`, `expo-haptics`, `react-native-reanimated` |
| `checkbox` | Checkbox | `text` | `@expo/vector-icons`, `expo-haptics`, `react-native-reanimated` |
| `divider` | Divider | `text` | — |
| `drawer` | Drawer | — | `expo-status-bar`, `react-native-gesture-handler`, `react-native-reanimated`, `react-native-safe-area-context` |
| `header` | Header | — | `@expo/vector-icons`, `expo-status-bar` |
| `icon-button` | IconButton | `text` | `@shopify/react-native-skia`, `expo-haptics`, `react-native-reanimated` |
| `input` | Input | `text` | `react-native-reanimated` |
| `ios-transition` | IOSTransition | — | `@react-navigation/stack` |
| `list-tile` | ListTile | `text` | `expo-haptics`, `react-native-reanimated` |
| `modal` | Modal | `text` | `@expo/vector-icons`, `react-native-reanimated` |
| `page` | Page | — | — |
| `radio` | Radio | `checkbox`, `text` | `expo-haptics`, `react-native-reanimated` (plus `checkbox` deps) |
| `slider` | Slider | — | `@shopify/react-native-skia`, `expo-haptics`, `react-native-gesture-handler`, `react-native-reanimated` |
| `spinner` | Spinner | `text` | `@shopify/react-native-skia`, `react-native-reanimated` |
| `switch` | Switch | `text` | `expo-haptics`, `react-native-reanimated` |
| `tabs` | Tabs | `text` | `expo-haptics`, `react-native-reanimated` |
| `text` | Text | — | — |
| `toast` | Toast | — | `@expo/vector-icons`, `@shopify/react-native-skia`, `react-native-reanimated` |
