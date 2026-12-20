import { StyleSheet } from 'react-native';
import { rounded, ThemeColors } from '../factory';

export const AVATAR_SIZES = {
  sm: { dimension: 32, fontSize: 12, iconSize: 14, statusSize: 10, borderWidth: 2 },
  md: { dimension: 44, fontSize: 15, iconSize: 18, statusSize: 12, borderWidth: 2 },
  lg: { dimension: 56, fontSize: 18, iconSize: 24, statusSize: 14, borderWidth: 2.5 },
  xl: { dimension: 72, fontSize: 24, iconSize: 30, statusSize: 16, borderWidth: 3 },
} as const;

export type AvatarSize = keyof typeof AVATAR_SIZES;

export const createStyles = (colors: ThemeColors) =>
  StyleSheet.create({
    wrapper: {
      position: 'relative',
      alignSelf: 'flex-start',
    },
    circle: {
      borderRadius: rounded.full,
      backgroundColor: colors.surfaceVariant,
      alignItems: 'center',
      justifyContent: 'center',
      overflow: 'hidden',
    },
    image: {
      width: '100%',
      height: '100%',
    },
    imageOutline: {
      position: 'absolute',
      top: 0,
      right: 0,
      bottom: 0,
      left: 0,
      borderRadius: rounded.full,
      borderWidth: 1,
    },
    initials: {
      color: colors.foreground,
      fontWeight: '600',
      letterSpacing: 0.4,
    },
    statusDot: {
      position: 'absolute',
      right: 0,
      bottom: 0,
      borderRadius: rounded.full,
      borderColor: colors.surface,
    },
    groupContainer: {
      flexDirection: 'row',
      alignItems: 'center',
    },
    groupItemRing: {
      borderRadius: rounded.full,
      borderWidth: 2,
      borderColor: colors.surface,
    },
    overflowBadge: {
      borderRadius: rounded.full,
      backgroundColor: colors.surfaceVariant,
      borderWidth: 2,
      borderColor: colors.surface,
      alignItems: 'center',
      justifyContent: 'center',
    },
    overflowText: {
      color: colors.foreground,
      fontWeight: '600',
    },
  });
