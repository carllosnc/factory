import { StyleSheet } from 'react-native';
import { spacing, ThemeColors, typography } from '../factory';

export const iconButtonSizes = {
  sm: {
    size: 40,
    iconSize: 18,
    borderRadius: 12,
  },
  md: {
    size: 56,
    iconSize: 24,
    borderRadius: 16,
  },
  lg: {
    size: 64,
    iconSize: 28,
    borderRadius: 20,
  },
} as const;

export type IconButtonSize = keyof typeof iconButtonSizes;

export const styles = (colors: ThemeColors) => StyleSheet.create({
  root: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  container: {
    position: 'relative',
  },
  inner: {
    flex: 1,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconContainer: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  label: {
    marginTop: spacing.s4,
    fontSize: typography.xs,
    lineHeight: 14,
    color: colors.foreground,
    fontWeight: '500',
  },
  badge: {
    position: 'absolute',
    top: -5,
    right: -5,
    backgroundColor: colors.error,
    minWidth: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 1.5,
    borderColor: colors.background,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 4,
    paddingBottom: 1.5,
    zIndex: 10,
  },
  dotBadge: {
    position: 'absolute',
    top: -2,
    right: -2,
    backgroundColor: colors.error,
    width: 12,
    height: 12,
    borderRadius: 6,
    borderWidth: 1.5,
    borderColor: colors.background,
    zIndex: 10,
  },
  badgeText: {
    color: colors.onError,
    fontSize: 10,
    lineHeight: 12,
    fontWeight: '700',
    textAlign: 'center',
    includeFontPadding: false,
    textAlignVertical: 'center',
  },
});

export const ANIMATION_DURATION = {
  SCALE: 150,
};

export const BUTTON_SCALE_VALUE = 0.96;
