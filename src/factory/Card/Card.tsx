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

import { rounded, RoundedScale } from '../factory';
import { useTheme } from '../ThemeContext';
import { Text } from '../Text/Text';
import {
  createStyles,
  CARD_PRESS_SCALE,
  CARD_PRESS_DURATION,
} from './Card.styles';

export type CardVariant = 'elevated' | 'outlined' | 'filled';

export interface CardProps {
  children: React.ReactNode;
  variant?: CardVariant;
  rounded?: RoundedScale;
  padded?: boolean;
  onPress?: () => void;
  disabled?: boolean;
  haptic?: boolean;
  style?: StyleProp<ViewStyle>;
  accessibilityLabel?: string;
  accessibilityHint?: string;
  testID?: string;
}

export interface CardHeaderProps {
  title?: string;
  subtitle?: string;
  left?: React.ReactNode;
  right?: React.ReactNode;
  children?: React.ReactNode;
  style?: StyleProp<ViewStyle>;
  testID?: string;
}

export interface CardContentProps {
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
  testID?: string;
}

export interface CardFooterProps {
  children: React.ReactNode;
  divider?: boolean;
  style?: StyleProp<ViewStyle>;
  testID?: string;
}

export const Card = ({
  children,
  variant = 'elevated',
  rounded: roundedToken = 'xl',
  padded = false,
  onPress,
  disabled = false,
  haptic = true,
  style,
  accessibilityLabel,
  accessibilityHint,
  testID,
}: CardProps) => {
  const { colors, isDark } = useTheme();
  const reducedMotion = useReducedMotion();
  const styles = useMemo(() => createStyles(colors, isDark), [colors, isDark]);
  const scale = useSharedValue(1);
  const pressOpacity = useSharedValue(1);

  const radius = rounded[roundedToken];

  const handlePressIn = () => {
    if (!disabled && onPress) {
      if (reducedMotion) {
        scale.value = 1;
        pressOpacity.value = withTiming(0.85, { duration: 100 });
      } else {
        scale.value = withTiming(CARD_PRESS_SCALE, {
          duration: CARD_PRESS_DURATION,
          easing: Easing.out(Easing.ease),
        });
      }
    }
  };

  const handlePressOut = () => {
    if (!disabled && onPress) {
      if (reducedMotion) {
        pressOpacity.value = withTiming(1, { duration: 100 });
      } else {
        scale.value = withTiming(1, {
          duration: CARD_PRESS_DURATION,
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

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
    opacity: pressOpacity.value,
  }));

  const containerStyles: StyleProp<ViewStyle> = [
    styles.base,
    styles[variant],
    { borderRadius: radius },
    padded && styles.padded,
    disabled && styles.disabled,
    style,
  ];

  if (onPress) {
    return (
      <Pressable
        onPress={handlePress}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        disabled={disabled}
        accessibilityRole="button"
        accessibilityLabel={accessibilityLabel}
        accessibilityHint={accessibilityHint}
        accessibilityState={{ disabled }}
        testID={testID}
      >
        <Animated.View style={[containerStyles, animatedStyle]}>
          {children}
        </Animated.View>
      </Pressable>
    );
  }

  return (
    <View
      style={containerStyles}
      accessibilityLabel={accessibilityLabel}
      testID={testID}
    >
      {children}
    </View>
  );
};

export const CardHeader = ({
  title,
  subtitle,
  left,
  right,
  children,
  style,
  testID,
}: CardHeaderProps) => {
  const { colors, isDark } = useTheme();
  const styles = useMemo(() => createStyles(colors, isDark), [colors, isDark]);

  return (
    <View style={[styles.header, style]} testID={testID}>
      {left && <View style={styles.headerSlot}>{left}</View>}
      {children ? (
        <View style={styles.headerTextContainer}>{children}</View>
      ) : (
        <View style={styles.headerTextContainer}>
          {title && (
            <Text variant="h3" style={styles.headerTitle} truncate>
              {title}
            </Text>
          )}
          {subtitle && (
            <Text variant="caption" style={styles.headerSubtitle} truncate={2}>
              {subtitle}
            </Text>
          )}
        </View>
      )}
      {right && <View style={styles.headerSlot}>{right}</View>}
    </View>
  );
};

export const CardContent = ({ children, style, testID }: CardContentProps) => {
  const { colors, isDark } = useTheme();
  const styles = useMemo(() => createStyles(colors, isDark), [colors, isDark]);

  return (
    <View style={[styles.content, style]} testID={testID}>
      {children}
    </View>
  );
};

export const CardFooter = ({
  children,
  divider = false,
  style,
  testID,
}: CardFooterProps) => {
  const { colors, isDark } = useTheme();
  const styles = useMemo(() => createStyles(colors, isDark), [colors, isDark]);

  return (
    <View
      style={[styles.footer, divider && styles.footerDivider, style]}
      testID={testID}
    >
      {children}
    </View>
  );
};
