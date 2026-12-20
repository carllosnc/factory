import React, { useMemo } from 'react';
import {
  View,
  Pressable,
  ViewStyle,
  StyleProp,
} from 'react-native';
import * as Haptics from 'expo-haptics';
import Animated, {
  useAnimatedStyle,
  withTiming,
  useSharedValue,
  interpolateColor,
  Easing,
  useReducedMotion,
} from 'react-native-reanimated';

import { createStyles } from './Switch.styles';
import { Text } from '../Text/Text';
import { useTheme } from '../ThemeContext';

export interface SwitchProps {
  title: string;
  subtitle?: string;
  value: boolean;
  onValueChange: (value: boolean) => void;
  style?: StyleProp<ViewStyle>;
  divider?: boolean;
  disabled?: boolean;
}

const SWITCH_DURATION = 150;
const SWITCH_EASING = Easing.bezier(0.2, 0, 0, 1);

export const Switch = ({
  title,
  subtitle,
  value,
  onValueChange,
  style,
  divider = false,
  disabled = false,
}: SwitchProps) => {
  const { colors, isDark } = useTheme();
  const styles = useMemo(() => createStyles(colors, isDark), [colors, isDark]);
  const reducedMotion = useReducedMotion();

  const handlePress = () => {
    if (!disabled) {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      onValueChange(!value);
    }
  };

  const switchValue = useSharedValue(value ? 1 : 0);
  const thumbPosition = useSharedValue(value ? 20 : 0);

  React.useEffect(() => {
    const target = value ? 1 : 0;
    switchValue.value = withTiming(target, {
      duration: SWITCH_DURATION,
      easing: SWITCH_EASING,
    });
    thumbPosition.value = reducedMotion
      ? target * 20
      : withTiming(target * 20, {
          duration: SWITCH_DURATION,
          easing: SWITCH_EASING,
        });
  }, [value, reducedMotion]);

  const animatedTrackStyle = useAnimatedStyle(() => {
    const backgroundColor = interpolateColor(
      switchValue.value,
      [0, 1],
      [colors.borderStrong, colors.primary]
    );

    return {
      backgroundColor,
    };
  });

  const animatedThumbStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: thumbPosition.value }],
  }));

  return (
    <Pressable
      onPress={handlePress}
      disabled={disabled}
      testID="switch-tile"
      accessibilityRole="switch"
      accessibilityLabel={title}
      accessibilityState={{ checked: value, disabled }}
    >
      {({ pressed }) => (
        <View
          style={[
            styles.container,
            divider && styles.divider,
            disabled && { opacity: 0.5 },
            pressed && !disabled && { opacity: 0.7 },
            style,
          ]}
        >
          <View style={styles.content}>
            <Text style={styles.title} numberOfLines={1}>{title}</Text>
            {subtitle && (
              <Text style={styles.subtitle} numberOfLines={2}>{subtitle}</Text>
            )}
          </View>

          <Animated.View style={[styles.switchBase, animatedTrackStyle]}>
            <Animated.View
              style={[
                styles.switchThumb,
                animatedThumbStyle,
                disabled && { shadowOpacity: 0, elevation: 0 },
              ]}
            />
          </Animated.View>
        </View>
      )}
    </Pressable>
  );
};
