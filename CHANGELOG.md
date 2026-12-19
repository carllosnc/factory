# Changelog

All notable changes to this project will be documented in this file.

## [0.0.1] - 2026-12-19

### Added
- **32 UI Components + Transitions:**
  - **Core (20):** `Accordion` (`AccordionGroup`), `BottomBar`, `BottomSheet`, `Button`, `Checkbox`, `Divider`, `Drawer`, `Header`, `IconButton`, `Input`, `ListTile` (`ListTileGroup`, `ListTileIcon`), `Modal`, `Page`, `Radio`, `Slider`, `Spinner` (`LoadingOverlay`), `Switch`, `Tabs`, `Text`, `Toast` (`ToastProvider`), plus `IOSTransition`.
  - **Tier 1 (8):** `Card`, `Avatar` (`AvatarGroup`), `Badge`, `Chip`, `Select` (powered by `BottomSheet`), `Alert`, `Skeleton` (`SkeletonText`), `ProgressBar` (`CircularProgress`).
  - **Tier 2 (4):** `SegmentedControl`, `SearchBar`, `OtpInput`, `EmptyState`.
- **Copy-Paste Distribution CLI (`@carllosnc/factory`):** Added deterministic registry generator (`scripts/generate-registry.ts` + `registry.json`), CLI commands (`init`, `add`, `list`, `info`, `doctor`), `tsup` bundle (`exec/cli.js`), consumer docs (`docs/CLI.md`), and strict npm `files` allowlist.
- **Theme & Design Tokens:** `ThemeProvider` / `useTheme` with light and dark modes plus `colors` (`primary`, `success`, `warning`, `error`, `base`), `uiColors`, `spacing`, `rounded`, `typography`, and `buttonSizes` tokens in `src/factory/factory.ts`.
- **Accessibility & Fixes:** Semantic accessibility roles, states, and labels across interactive controls; fixed `Modal` backdrop layout separation; removed unused state in `Input` and internal `IconButton.styles` export leak.
- **Testing & CI:** Jest + React Native Testing Library unit tests across all components, `LoadingOverlay`, `ThemeContext`, and the CLI/registry helpers, plus `.github/workflows/ci.yml` running `bun run typecheck` and `bun run test`.
- **Docs & Visuals:** Updated `README.md` with hero banner (`assets/hero-banner.png`), CLI quick start, and full component index, plus MIT `LICENSE`.
