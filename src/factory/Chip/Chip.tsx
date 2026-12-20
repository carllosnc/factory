import React, { useMemo } from 'react';
import {
  View,
  Pressable,
  ViewStyle,
  StyleProp,
} from 'react-native';
import * as Haptics from 'expo-haptics';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  Easing,
  useReducedMotion,
} from 'react-native-reanimated';
import { Feather } from '@expo/vector-icons';

import { useTheme } from '../ThemeContext';
import { Text } from '../Text/Text';
import {
  CHIP_PRESS_DURATION,
  CHIP_PRESS_SCALE,
  CHIP_SIZES,
  ChipSize,
  createStyles,
} from './Chip.styles';

export interface ChipProps {
  label: string;
  selected?: boolean;
  onPress?: () => void;
  onRemove?: () => void;
  leftIcon?: React.ReactNode;
  size?: ChipSize;
  disabled?: boolean;
  haptic?: boolean;
  style?: StyleProp<ViewStyle>;
  accessibilityLabel?: string;
  removeAccessibilityLabel?: string;
  testID?: string;
}

export const Chip = ({
  label,
  selected = false,
  onPress,
  onRemove,
  leftIcon,
  size = 'md',
  disabled = false,
  haptic = true,
  style,
  accessibilityLabel,
  removeAccessibilityLabel,
  testID,
}: ChipProps) => {
  const { colors } = useTheme();
  const reducedMotion = useReducedMotion();
  const styles = useMemo(() => createStyles(colors), [colors]);
  const sizeConfig = CHIP_SIZES[size];
  const scale = useSharedValue(1);
  const pressOpacity = useSharedValue(1);

  const isInteractive = Boolean(onPress) && !disabled;
  const foregroundColor = selected ? colors.onPrimary : colors.foreground;

  const handlePressIn = () => {
    if (isInteractive) {
      if (reducedMotion) {
        scale.value = 1;
        pressOpacity.value = withTiming(0.85, { duration: 100 });
      } else {
        scale.value = withTiming(CHIP_PRESS_SCALE, {
          duration: CHIP_PRESS_DURATION,
          easing: Easing.out(Easing.ease),
        });
      }
    }
  };

  const handlePressOut = () => {
    if (isInteractive) {
      if (reducedMotion) {
        pressOpacity.value = withTiming(1, { duration: 100 });
      } else {
        scale.value = withTiming(1, {
          duration: CHIP_PRESS_DURATION,
          easing: Easing.out(Easing.ease),
        });
      }
    }
  };

  const handlePress = () => {
    if (!disabled && onPress) {
      if (haptic) {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      }
      onPress();
    }
  };

  const handleRemove = () => {
    if (!disabled && onRemove) {
      if (haptic) {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      }
      onRemove();
    }
  };

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
    opacity: pressOpacity.value,
  }));

  const content = (
    <>
      {leftIcon && (
        <View style={styles.iconContainer}>
          {React.isValidElement(leftIcon)
            ? React.cloneElement(leftIcon as React.ReactElement<any>, {
                size: sizeConfig.iconSize,
                color: foregroundColor,
              })
            : leftIcon}
        </View>
      )}
      <Text
        style={[
          styles.label,
          {
            fontSize: sizeConfig.fontSize,
            lineHeight: Math.round(sizeConfig.fontSize * 1.25),
            textAlignVertical: 'center',
          },
          selected && styles.selectedLabel,
        ]}
        truncate
      >
        {label}
      </Text>
      {onRemove && (
        <Pressable
          onPress={handleRemove}
          disabled={disabled}
          hitSlop={6}
          accessibilityRole="button"
          accessibilityLabel={removeAccessibilityLabel ?? `Remove ${label}`}
          accessibilityState={{ disabled }}
          style={styles.removeButton}
          testID={testID ? `${testID}-remove` : 'chip-remove'}
        >
          <Feather
            name="x"
            size={sizeConfig.iconSize}
            color={foregroundColor}
          />
        </Pressable>
      )}
    </>
  );

  const paddingLeft = leftIcon
    ? Math.max(0, sizeConfig.paddingHorizontal - 2)
    : sizeConfig.paddingHorizontal;
  const paddingRight = onRemove
    ? Math.max(0, sizeConfig.paddingHorizontal - 2)
    : sizeConfig.paddingHorizontal;

  const containerStyle: StyleProp<ViewStyle> = [
    styles.container,
    {
      height: sizeConfig.height,
      paddingLeft,
      paddingRight,
    },
    selected && styles.selectedContainer,
    disabled && styles.disabled,
    style,
  ];

  if (onPress) {
    return (
      <Animated.View style={animatedStyle}>
        <Pressable
          onPress={handlePress}
          onPressIn={handlePressIn}
          onPressOut={handlePressOut}
          disabled={disabled}
          accessibilityRole="button"
          accessibilityLabel={accessibilityLabel ?? label}
          accessibilityState={{ selected, disabled }}
          style={containerStyle}
          testID={testID}
        >
          {content}
        </Pressable>
      </Animated.View>
    );
  }

  return (
    <View
      style={containerStyle}
      accessible={!onRemove}
      accessibilityRole="text"
      accessibilityLabel={accessibilityLabel ?? label}
      accessibilityState={{ selected, disabled }}
      testID={testID}
    >
      {content}
    </View>
  );
};

export type { ChipSize };
