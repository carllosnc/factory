import React, { useState, useMemo } from 'react';
import {
  StyleSheet,
  Pressable,
  View,
  ViewStyle,
  TextStyle,
  LayoutChangeEvent,
  StyleProp,
  Text as RNText,
} from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withTiming,
  Easing,
  useReducedMotion,
} from 'react-native-reanimated';
import {
  Canvas,
  RoundedRect,
} from "@shopify/react-native-skia";
import * as Haptics from 'expo-haptics';
import { styles as createStyles, BUTTON_SCALE_VALUE, ANIMATION_DURATION, iconButtonSizes, IconButtonSize } from './IconButton.styles';
import { useTheme } from '../ThemeContext';
import { Text } from '../Text/Text';

interface IconButtonProps {
  icon: React.ReactNode;
  label?: string;
  badge?: number | boolean;
  onPress?: () => void;
  variant?: 'primary' | 'success' | 'error' | 'base' | 'info' | 'danger' | 'outline';
  size?: IconButtonSize;
  style?: StyleProp<ViewStyle>;
  containerStyle?: StyleProp<ViewStyle>;
  labelStyle?: StyleProp<TextStyle>;
  haptic?: boolean;
  disabled?: boolean;
  loading?: boolean;
}

const AnimatedView = Animated.createAnimatedComponent(View);

export const IconButton = ({
  icon,
  label,
  badge,
  onPress,
  variant = 'base',
  size = 'md',
  style,
  containerStyle,
  labelStyle,
  haptic = true,
  disabled = false,
  loading = false,
}: IconButtonProps) => {
  const { colors, isDark } = useTheme();
  const reducedMotion = useReducedMotion();
  const styles = useMemo(() => createStyles(colors), [colors]);
  const [layout, setLayout] = useState({ width: 0, height: 0 });
  const scale = useSharedValue(1);
  const pressOpacity = useSharedValue(1);

  const sizeConfig = iconButtonSizes[size];
  const radius = sizeConfig.borderRadius;
  const isOutline = variant === 'outline';

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
    opacity: pressOpacity.value,
  }));

  const onLayout = (event: LayoutChangeEvent) => {
    const { width, height } = event.nativeEvent.layout;
    setLayout({ width, height });
  };

  const handlePressIn = () => {
    if (disabled || loading) return;
    if (reducedMotion) {
      scale.value = 1;
      pressOpacity.value = withTiming(0.85, { duration: 100 });
    } else {
      scale.value = withTiming(BUTTON_SCALE_VALUE, {
        duration: ANIMATION_DURATION.SCALE,
        easing: Easing.out(Easing.ease),
      });
    }
    if (haptic) {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
  };

  const handlePressOut = () => {
    if (reducedMotion) {
      pressOpacity.value = withTiming(1, { duration: 100 });
    } else {
      scale.value = withTiming(1, {
        duration: ANIMATION_DURATION.SCALE,
        easing: Easing.out(Easing.ease),
      });
    }
  };

  const { variantColor, textColor } = useMemo(() => {
    if (isOutline) {
      return { variantColor: 'transparent', textColor: colors.primary };
    }
    switch (variant) {
      case 'success':
        return { variantColor: colors.success, textColor: colors.onSuccess };
      case 'error':
      case 'danger':
        return { variantColor: colors.error, textColor: colors.onError };
      case 'info':
        return { variantColor: colors.primary, textColor: colors.onPrimary };
      case 'base':
        return {
          variantColor: isDark ? colors.surfaceElevated : colors.foregroundMuted,
          textColor: colors.onPrimary,
        };
      case 'primary':
      default:
        return { variantColor: colors.primary, textColor: colors.onPrimary };
    }
  }, [variant, colors, isDark, isOutline]);

  const renderBadge = () => {
    if (!badge || loading) return null;

    if (typeof badge === 'number') {
      const isMultiChar = badge > 9;
      return (
        <View style={[
          styles.badge,
          isMultiChar && { right: -8, paddingHorizontal: 7 }
        ]}>
          <RNText style={styles.badgeText} numberOfLines={1}>
            {badge > 99 ? '99+' : badge}
          </RNText>
        </View>
      );
    }

    if (badge === true) {
      return <View style={styles.dotBadge} />;
    }

    return null;
  };

  return (
    <View style={[styles.root, style]}>
      <Pressable
        onPress={onPress}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        onLayout={onLayout}
        disabled={disabled || loading}
        accessibilityRole="button"
        accessibilityLabel={label}
        accessibilityState={{ disabled: disabled || loading, busy: loading }}
        style={[
          styles.container,
          {
            width: sizeConfig.size,
            height: sizeConfig.size,
            borderRadius: radius,
          },
          isOutline && {
            borderWidth: 1.5,
            borderColor: colors.borderStrong,
            backgroundColor: 'transparent',
          },
          disabled && { opacity: 0.5 },
          containerStyle
        ]}
      >
        <AnimatedView style={[styles.inner, { borderRadius: radius }, animatedStyle]}>
          {!isOutline && layout.width > 0 && (
            <Canvas style={[StyleSheet.absoluteFill, { borderRadius: radius }]}>
              <RoundedRect
                x={0}
                y={0}
                width={layout.width}
                height={layout.height}
                r={radius}
                color={variantColor}
              />
            </Canvas>
          )}
          <View style={styles.iconContainer}>
            {React.isValidElement(icon)
              ? React.cloneElement(icon as React.ReactElement<any>, {
                  size: sizeConfig.iconSize,
                  color: textColor
                })
              : icon}
          </View>
        </AnimatedView>
        {renderBadge()}
      </Pressable>
      {label && (
        <Text style={[styles.label, labelStyle]}>
          {label}
        </Text>
      )}
    </View>
  );
};
