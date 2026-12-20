import { StyleSheet } from 'react-native';
import { rounded, spacing, ThemeColors } from '../factory';

export const BADGE_SIZES = {
  sm: {
    paddingHorizontal: spacing.s5,
    paddingVertical: spacing.s2,
    fontSize: 11,
    lineHeight: 14,
    minHeight: 20,
    dotSize: 8,
    countMinWidth: 20,
  },
  md: {
    paddingHorizontal: spacing.s6,
    paddingVertical: spacing.s3,
    fontSize: 12,
    lineHeight: 16,
    minHeight: 24,
    dotSize: 10,
    countMinWidth: 24,
  },
} as const;

export type BadgeSize = keyof typeof BADGE_SIZES;

export const createStyles = (colors: ThemeColors) =>
  StyleSheet.create({
    pill: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      alignSelf: 'flex-start',
      borderRadius: rounded.full,
      gap: spacing.s3,
    },
    text: {
      fontWeight: '600',
      includeFontPadding: false,
      textAlignVertical: 'center',
    },
    dot: {
      borderRadius: rounded.full,
      alignSelf: 'flex-start',
    },
    countPill: {
      borderRadius: rounded.full,
      alignItems: 'center',
      justifyContent: 'center',
      alignSelf: 'flex-start',
      paddingHorizontal: spacing.s4,
    },
    countText: {
      fontWeight: '700',
      color: colors.onPrimary,
      includeFontPadding: false,
      textAlignVertical: 'center',
    },
  });
