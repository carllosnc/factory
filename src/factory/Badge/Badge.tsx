import React, { useMemo } from 'react';
import { View, ViewStyle, StyleProp } from 'react-native';

import { useTheme } from '../ThemeContext';
import { Text } from '../Text/Text';
import { BADGE_SIZES, BadgeSize, createStyles } from './Badge.styles';

export type BadgeVariant =
  | 'default'
  | 'primary'
  | 'success'
  | 'warning'
  | 'error'
  | 'outline';

export interface BadgeProps {
  label?: string;
  children?: React.ReactNode;
  variant?: BadgeVariant;
  size?: BadgeSize;
  dot?: boolean;
  count?: number;
  max?: number;
  showZero?: boolean;
  leftIcon?: React.ReactNode;
  style?: StyleProp<ViewStyle>;
  accessibilityLabel?: string;
  testID?: string;
}

export const Badge = ({
  label,
  children,
  variant = 'default',
  size = 'md',
  dot = false,
  count,
  max = 99,
  showZero = false,
  leftIcon,
  style,
  accessibilityLabel,
  testID,
}: BadgeProps) => {
  const { colors } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);
  const sizeConfig = BADGE_SIZES[size];

  const palette = useMemo(() => {
    switch (variant) {
      case 'primary':
        return {
          pillBg: colors.primarySubtle,
          pillText: colors.primary,
          borderColor: 'transparent',
          solidBg: colors.primary,
          solidText: colors.onPrimary,
        };
      case 'success':
        return {
          pillBg: colors.successSubtle,
          pillText: colors.success,
          borderColor: 'transparent',
          solidBg: colors.success,
          solidText: colors.onSuccess,
        };
      case 'warning':
        return {
          pillBg: colors.warningSubtle,
          pillText: colors.warning,
          borderColor: 'transparent',
          solidBg: colors.warning,
          solidText: colors.onWarning,
        };
      case 'error':
        return {
          pillBg: colors.errorSubtle,
          pillText: colors.error,
          borderColor: 'transparent',
          solidBg: colors.error,
          solidText: colors.onError,
        };
      case 'outline':
        return {
          pillBg: 'transparent',
          pillText: colors.foreground,
          borderColor: colors.borderStrong,
          solidBg: 'transparent',
          solidText: colors.foreground,
        };
      case 'default':
      default:
        return {
          pillBg: colors.surfaceSubtle,
          pillText: colors.foreground,
          borderColor: 'transparent',
          solidBg: colors.foreground,
          solidText: colors.foregroundInverted,
        };
    }
  }, [variant, colors]);

  if (dot) {
    return (
      <View
        style={[
          styles.dot,
          {
            width: sizeConfig.dotSize,
            height: sizeConfig.dotSize,
            backgroundColor:
              variant === 'outline' ? 'transparent' : palette.solidBg,
            borderWidth: variant === 'outline' ? 1.5 : 0,
            borderColor: palette.borderColor,
          },
          style,
        ]}
        accessible
        accessibilityRole="text"
        accessibilityLabel={accessibilityLabel ?? `${variant} indicator`}
        testID={testID}
      />
    );
  }

  if (typeof count === 'number') {
    if (count <= 0 && !showZero) {
      return null;
    }

    const displayCount = count > max ? `${max}+` : `${Math.max(0, count)}`;

    return (
      <View
        style={[
          styles.countPill,
          {
            minWidth: sizeConfig.countMinWidth,
            height: sizeConfig.minHeight,
            backgroundColor: palette.solidBg,
            borderWidth: variant === 'outline' ? 1.5 : 0,
            borderColor: palette.borderColor,
          },
          style,
        ]}
        accessible
        accessibilityRole="text"
        accessibilityLabel={accessibilityLabel ?? `${displayCount} notifications`}
        testID={testID}
      >
        <Text
          style={[
            styles.countText,
            {
              fontSize: sizeConfig.fontSize,
              lineHeight: sizeConfig.lineHeight,
              color: palette.solidText,
            },
          ]}
        >
          {displayCount}
        </Text>
      </View>
    );
  }

  const content = label ?? children;
  const computedAccessibilityLabel =
    accessibilityLabel ?? (typeof content === 'string' ? content : undefined);

  return (
    <View
      style={[
        styles.pill,
        {
          minHeight: sizeConfig.minHeight,
          paddingHorizontal: sizeConfig.paddingHorizontal,
          paddingVertical: sizeConfig.paddingVertical,
          backgroundColor: palette.pillBg,
          borderWidth: variant === 'outline' ? 1.5 : 0,
          borderColor: palette.borderColor,
        },
        style,
      ]}
      accessible
      accessibilityRole="text"
      accessibilityLabel={computedAccessibilityLabel}
      testID={testID}
    >
      {leftIcon}
      {typeof content === 'string' || typeof content === 'number' ? (
        <Text
          style={[
            styles.text,
            {
              fontSize: sizeConfig.fontSize,
              lineHeight: sizeConfig.lineHeight,
              color: palette.pillText,
            },
          ]}
        >
          {content}
        </Text>
      ) : (
        content
      )}
    </View>
  );
};

export type { BadgeSize };
