import { StyleSheet } from 'react-native';
import { ThemeColors } from '../factory';

export const SKELETON_SHIMMER_DURATION = 1100;

export const getSkeletonPalette = (colors: ThemeColors, isDark: boolean) => ({
  base: colors.surfaceSubtle,
  highlight: isDark ? colors.surfaceElevated : colors.background,
  surface: colors.surfaceSubtle,
});

export const createStyles = (colors: ThemeColors, _isDark?: boolean) =>
  StyleSheet.create({
    base: {
      backgroundColor: colors.surfaceSubtle,
      overflow: 'hidden',
    },
    textGroup: {
      width: '100%',
    },
  });
