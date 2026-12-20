import { Platform, StyleSheet } from 'react-native';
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
    top: -6,
    right: -6,
    backgroundColor: colors.error,
    minWidth: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: colors.background,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 5,
    zIndex: 10,
  },
  dotBadge: {
    position: 'absolute',
    top: -2,
    right: -2,
    backgroundColor: colors.error,
    width: 10,
    height: 10,
    borderRadius: 5,
    borderWidth: 2,
    borderColor: colors.background,
    zIndex: 10,
  },
  badgeText: {
    color: colors.onError,
    fontSize: 11,
    fontWeight: 'bold',
    fontFamily: Platform.OS === 'android' ? 'sans-serif-black' : undefined,
    textAlign: 'center',
    includeFontPadding: false,
    transform: [{ translateY: -0.5 }],
  },
});

export const ANIMATION_DURATION = {
  SCALE: 150,
};

export const BUTTON_SCALE_VALUE = 0.96;
