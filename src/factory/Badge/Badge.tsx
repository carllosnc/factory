import React, { useMemo } from 'react';
import { View, ViewStyle, StyleProp } from 'react-native';

import { colors as baseColors } from '../factory';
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
  const { colors, isDark } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);
  const sizeConfig = BADGE_SIZES[size];

  const palette = useMemo(() => {
    switch (variant) {
      case 'primary':
        return {
          pillBg: isDark ? baseColors.primary.t900 : baseColors.primary.t100,
          pillText: isDark ? baseColors.primary.t200 : baseColors.primary.t700,
          borderColor: 'transparent',
          solidBg: colors.primary,
          solidText: colors.onPrimary,
        };
      case 'success':
        return {
          pillBg: isDark ? baseColors.success.t900 : baseColors.success.t100,
          pillText: isDark ? baseColors.success.t200 : baseColors.success.t700,
          borderColor: 'transparent',
          solidBg: colors.success,
          solidText: baseColors.base.t50,
        };
      case 'warning':
        return {
          pillBg: isDark ? baseColors.warning.t900 : baseColors.warning.t100,
          pillText: isDark ? baseColors.warning.t200 : baseColors.warning.t700,
          borderColor: 'transparent',
          solidBg: colors.warning,
          solidText: baseColors.base.t950,
        };
      case 'error':
        return {
          pillBg: isDark ? baseColors.error.t900 : baseColors.error.t100,
          pillText: isDark ? baseColors.error.t200 : baseColors.error.t700,
          borderColor: 'transparent',
          solidBg: colors.error,
          solidText: baseColors.base.t50,
        };
      case 'outline':
        return {
          pillBg: 'transparent',
          pillText: colors.foreground,
          borderColor: colors.border,
          solidBg: 'transparent',
          solidText: colors.foreground,
        };
      case 'default':
      default:
        return {
          pillBg: colors.surfaceVariant,
          pillText: colors.foreground,
          borderColor: 'transparent',
          solidBg: colors.foreground,
          solidText: isDark ? baseColors.base.t900 : baseColors.base.t50,
        };
    }
  }, [variant, isDark, colors]);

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
            { fontSize: sizeConfig.fontSize, color: palette.pillText },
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
