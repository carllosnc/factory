# Changelog

All notable changes to this project will be documented in this file.

## [0.0.1] - 2026-12-19

### Added
- **20 Core UI Components:** `Accordion`, `BottomBar`, `BottomSheet`, `Button`, `Checkbox`, `Divider`, `Drawer`, `Header`, `IconButton`, `Input`, `ListTile`, `LoadingOverlay`, `Modal`, `Page`, `Radio`, `Slider`, `Spinner`, `Switch`, `Tabs`, `Text`, and `Toast`.
- **Theme & Design Tokens:** `ThemeProvider` / `useTheme` with light and dark modes plus `colors` (`primary`, `success`, `error`, `warning`, `base`), `uiColors`, `spacing`, `rounded`, `typography`, and `buttonSizes` tokens in `src/factory/factory.ts`.
- **Accessibility:** Added semantic accessibility roles, states, and labels across interactive components (`Accordion`, `BottomBar`, `Button`, `Checkbox`, `Drawer`, `IconButton`, `Input`, `ListTile`, `Modal`, `Radio`, `Slider`, `Spinner`, `Switch`, `Tabs`, `Toast`).
- **Test Coverage:** Jest + React Native Testing Library unit test suites covering all core components, `LoadingOverlay`, and `ThemeContext`.
- **CI Workflow:** Added GitHub Actions workflow (`.github/workflows/ci.yml`) running `bun install --frozen-lockfile`, `bun run typecheck`, and `bun run test`.
