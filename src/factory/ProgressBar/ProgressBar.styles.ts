import { StyleSheet } from 'react-native';
import { rounded, spacing, ThemeColors, typography } from '../factory';

export const PROGRESS_SIZES = {
  sm: 4,
  md: 8,
  lg: 12,
} as const;

export type ProgressBarSize = keyof typeof PROGRESS_SIZES;

export const PROGRESS_ANIMATION_DURATION = 250;
export const PROGRESS_INDETERMINATE_DURATION = 1200;

export const createStyles = (colors: ThemeColors) =>
  StyleSheet.create({
    wrapper: {
      width: '100%',
      gap: spacing.s3,
    },
    headerRow: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: spacing.s4,
    },
    label: {
      fontSize: typography.xs,
      fontWeight: '500',
      color: colors.foreground,
    },
    valueText: {
      fontSize: typography.xs,
      fontWeight: '600',
      color: colors.foregroundMuted,
    },
    track: {
      width: '100%',
      borderRadius: rounded.full,
      backgroundColor: colors.surfaceSubtle,
      overflow: 'hidden',
    },
    fill: {
      height: '100%',
      borderRadius: rounded.full,
    },
    circularContainer: {
      alignItems: 'center',
      justifyContent: 'center',
      position: 'relative',
    },
    circularTrack: {
      position: 'absolute',
      top: 0,
      left: 0,
    },
    halfClip: {
      position: 'absolute',
      top: 0,
      overflow: 'hidden',
    },
    halfCircle: {
      position: 'absolute',
      top: 0,
    },
    circularCenter: {
      position: 'absolute',
      alignItems: 'center',
      justifyContent: 'center',
    },
    circularLabel: {
      fontWeight: '600',
      color: colors.foreground,
    },
  });
