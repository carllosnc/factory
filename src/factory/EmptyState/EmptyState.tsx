import React, { useEffect, useMemo } from 'react';
import { View, StyleProp, ViewStyle } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  useReducedMotion,
} from 'react-native-reanimated';
import { Feather } from '@expo/vector-icons';

import { colors as baseColors } from '../factory';
import { useTheme } from '../ThemeContext';
import { Text } from '../Text/Text';
import { Button } from '../Button/Button';
import {
  createStyles,
  EMPTY_STATE_ENTRANCE_DURATION,
  EMPTY_STATE_SIZES,
  EmptyStateSize,
} from './EmptyState.styles';

export type EmptyStateVariant = 'default' | 'primary' | 'error';

export interface EmptyStateAction {
  label: string;
  onPress: () => void;
  disabled?: boolean;
  loading?: boolean;
}

export interface EmptyStateProps {
  title: string;
  description?: string;
  icon?: React.ReactNode;
  iconName?: keyof typeof Feather.glyphMap;
  illustration?: React.ReactNode;
  primaryAction?: EmptyStateAction | React.ReactNode;
  secondaryAction?: EmptyStateAction | React.ReactNode;
  size?: EmptyStateSize;
  variant?: EmptyStateVariant;
  animated?: boolean;
  style?: StyleProp<ViewStyle>;
  accessibilityLabel?: string;
  testID?: string;
}

const isActionConfig = (
  value: EmptyStateAction | React.ReactNode
): value is EmptyStateAction =>
  typeof value === 'object' &&
  value !== null &&
  !React.isValidElement(value) &&
  'label' in value &&
  'onPress' in value;

export const EmptyState = ({
  title,
  description,
  icon,
  iconName,
  illustration,
  primaryAction,
  secondaryAction,
  size = 'full',
  variant = 'default',
  animated = true,
  style,
  accessibilityLabel,
  testID,
}: EmptyStateProps) => {
  const { colors, isDark } = useTheme();
  const reducedMotion = useReducedMotion();
  const styles = useMemo(() => createStyles(colors), [colors]);
  const sizeConfig = EMPTY_STATE_SIZES[size];

  const opacity = useSharedValue(animated ? 0 : 1);
  const translateY = useSharedValue(animated && !reducedMotion ? 10 : 0);

  useEffect(() => {
    if (animated) {
      if (reducedMotion) {
        translateY.value = 0;
        opacity.value = withTiming(1, { duration: 150 });
      } else {
        opacity.value = withTiming(1, { duration: EMPTY_STATE_ENTRANCE_DURATION });
        translateY.value = withTiming(0, {
          duration: EMPTY_STATE_ENTRANCE_DURATION,
        });
      }
    } else {
      opacity.value = 1;
      translateY.value = 0;
    }
  }, [animated, reducedMotion]);

  const animatedStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
    transform: [{ translateY: translateY.value }],
  }));

  const badgeColors = useMemo(() => {
    switch (variant) {
      case 'primary':
        return {
          backgroundColor: isDark
            ? baseColors.primary.t950
            : baseColors.primary.t50,
          borderColor: isDark
            ? baseColors.primary.t800
            : baseColors.primary.t200,
          iconColor: colors.primary,
        };
      case 'error':
        return {
          backgroundColor: isDark
            ? baseColors.error.t950
            : baseColors.error.t50,
          borderColor: isDark ? baseColors.error.t800 : baseColors.error.t200,
          iconColor: colors.error,
        };
      case 'default':
      default:
        return {
          backgroundColor: colors.surface,
          borderColor: colors.border,
          iconColor: colors.muted,
        };
    }
  }, [variant, isDark, colors]);

  const buttonSize = size === 'compact' ? 'sm' : 'md';
  const hasActions = Boolean(primaryAction || secondaryAction);

  return (
    <Animated.View
      style={[
        styles.container,
        {
          paddingHorizontal: sizeConfig.paddingHorizontal,
          paddingVertical: sizeConfig.paddingVertical,
        },
        animatedStyle,
        style,
      ]}
      accessibilityLabel={accessibilityLabel}
      testID={testID}
    >
      {illustration ? (
        <View
          style={[
            styles.illustrationSlot,
            { marginBottom: sizeConfig.iconMarginBottom },
          ]}
          testID={testID ? `${testID}-illustration` : 'empty-state-illustration'}
        >
          {illustration}
        </View>
      ) : (icon || iconName) ? (
        <View
          style={[
            styles.iconBadge,
            {
              width: sizeConfig.badgeSize,
              height: sizeConfig.badgeSize,
              marginBottom: sizeConfig.iconMarginBottom,
              backgroundColor: badgeColors.backgroundColor,
              borderColor: badgeColors.borderColor,
            },
          ]}
          testID={testID ? `${testID}-icon` : 'empty-state-icon'}
        >
          {icon ??
            (iconName ? (
              <Feather
                name={iconName}
                size={sizeConfig.iconSize}
                color={badgeColors.iconColor}
              />
            ) : null)}
        </View>
      ) : null}

      <Text
        style={[styles.title, { fontSize: sizeConfig.titleSize }]}
        accessibilityRole="header"
      >
        {title}
      </Text>

      {description && (
        <Text
          style={[
            styles.description,
            { maxWidth: sizeConfig.descriptionMaxWidth },
          ]}
        >
          {description}
        </Text>
      )}

      {hasActions && (
        <View
          style={[
            styles.actionsRow,
            { marginTop: sizeConfig.actionsMarginTop },
          ]}
        >
          {secondaryAction &&
            (isActionConfig(secondaryAction) ? (
              <Button
                title={secondaryAction.label}
                onPress={secondaryAction.onPress}
                variant="outline"
                size={buttonSize}
                disabled={secondaryAction.disabled}
                loading={secondaryAction.loading}
              />
            ) : (
              secondaryAction
            ))}

          {primaryAction &&
            (isActionConfig(primaryAction) ? (
              <Button
                title={primaryAction.label}
                onPress={primaryAction.onPress}
                variant={variant === 'error' ? 'error' : 'primary'}
                size={buttonSize}
                disabled={primaryAction.disabled}
                loading={primaryAction.loading}
              />
            ) : (
              primaryAction
            ))}
        </View>
      )}
    </Animated.View>
  );
};

export type { EmptyStateSize };
