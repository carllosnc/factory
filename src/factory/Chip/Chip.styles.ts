import { StyleSheet } from 'react-native';
import { rounded, spacing, ThemeColors } from '../factory';

export const CHIP_PRESS_SCALE = 0.96;
export const CHIP_PRESS_DURATION = 150;

export const CHIP_SIZES = {
  sm: {
    height: 30,
    paddingHorizontal: spacing.s5,
    fontSize: 12,
    iconSize: 14,
  },
  md: {
    height: 36,
    paddingHorizontal: spacing.s6,
    fontSize: 14,
    iconSize: 16,
  },
} as const;

export type ChipSize = keyof typeof CHIP_SIZES;

export const createStyles = (colors: ThemeColors) =>
  StyleSheet.create({
    container: {
      flexDirection: 'row',
      alignItems: 'center',
      alignSelf: 'flex-start',
      borderRadius: rounded.full,
      borderWidth: 1.5,
      borderColor: colors.border,
      backgroundColor: colors.surface,
      gap: spacing.s4,
    },
    selectedContainer: {
      backgroundColor: colors.primary,
      borderColor: colors.primary,
    },
    disabled: {
      opacity: 0.5,
    },
    label: {
      color: colors.foreground,
      fontWeight: '500',
      includeFontPadding: false,
      textAlignVertical: 'center',
    },
    selectedLabel: {
      color: colors.onPrimary,
    },
    iconContainer: {
      justifyContent: 'center',
      alignItems: 'center',
    },
    removeButton: {
      justifyContent: 'center',
      alignItems: 'center',
      marginLeft: spacing.s2,
      borderRadius: rounded.full,
    },
  });
