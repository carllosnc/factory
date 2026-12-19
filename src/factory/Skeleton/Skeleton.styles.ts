import { StyleSheet } from 'react-native';
import { colors as baseColors, ThemeColors } from '../factory';

export const SKELETON_SHIMMER_DURATION = 1100;

export const getSkeletonPalette = (colors: ThemeColors, isDark: boolean) => ({
  base: isDark ? baseColors.base.t800 : baseColors.base.t200,
  highlight: isDark ? baseColors.base.t700 : baseColors.base.t100,
  surface: colors.surfaceVariant,
});

export const createStyles = (colors: ThemeColors, isDark: boolean) =>
  StyleSheet.create({
    base: {
      backgroundColor: isDark ? baseColors.base.t800 : baseColors.base.t200,
      overflow: 'hidden',
    },
    textGroup: {
      width: '100%',
    },
  });
