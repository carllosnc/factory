import { StyleSheet } from 'react-native';
import { rounded, spacing, ThemeColors, typography } from '../factory';

export const SEGMENTED_SIZES = {
  sm: {
    height: 34,
    fontSize: 13,
    iconSize: 14,
  },
  md: {
    height: 40,
    fontSize: 14,
    iconSize: 16,
  },
} as const;

export type SegmentedControlSize = keyof typeof SEGMENTED_SIZES;

export const SEGMENTED_TRACK_PADDING = spacing.s3; // 4px
export const SEGMENTED_ANIMATION_DURATION = 150;

export const createStyles = (colors: ThemeColors, isDark: boolean) =>
  StyleSheet.create({
    wrapper: {
      width: '100%',
      gap: spacing.s3,
    },
    track: {
      flexDirection: 'row',
      alignItems: 'center',
      position: 'relative',
      width: '100%',
      padding: SEGMENTED_TRACK_PADDING,
      borderRadius: rounded.lg, // 12px outer = 7px thumb + 4px padding + 1px border
      backgroundColor: isDark ? colors.background : colors.surfaceVariant,
      borderWidth: 1,
      borderColor: isDark ? colors.border : 'rgba(15, 23, 42, 0.06)',
    },
    trackError: {
      borderWidth: 1.5,
      borderColor: colors.error,
    },
    thumb: {
      position: 'absolute',
      top: SEGMENTED_TRACK_PADDING,
      bottom: SEGMENTED_TRACK_PADDING,
      left: SEGMENTED_TRACK_PADDING,
      borderRadius: 7, // Concentric: 12px outer - 4px padding - 1px border
      backgroundColor: colors.surfaceLight,
      borderWidth: 1,
      borderColor: isDark
        ? 'rgba(255, 255, 255, 0.08)'
        : 'rgba(15, 23, 42, 0.06)',
      shadowColor: '#0f172a',
      shadowOffset: { width: 0, height: 1 },
      shadowOpacity: isDark ? 0 : 0.08,
      shadowRadius: 3,
      elevation: isDark ? 0 : 2,
    },
    thumbDisabled: {
      backgroundColor: colors.surface,
      borderColor: isDark ? colors.border : 'rgba(15, 23, 42, 0.05)',
      shadowOpacity: 0,
      elevation: 0,
    },
    segment: {
      flex: 1,
      height: '100%',
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: spacing.s3,
      paddingHorizontal: spacing.s4,
      zIndex: 1,
    },
    segmentInner: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: spacing.s3,
    },
    segmentContentDisabled: {
      opacity: 0.5,
    },
    label: {
      fontWeight: '500',
      color: colors.muted,
    },
    activeLabel: {
      fontWeight: '600',
      color: colors.foreground,
    },
    errorText: {
      fontSize: typography.xs,
      color: colors.error,
      marginLeft: 2,
    },
  });
