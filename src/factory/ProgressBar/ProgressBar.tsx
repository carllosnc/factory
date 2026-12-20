import React, { useEffect, useMemo, useState } from 'react';
import {
  View,
  ViewStyle,
  StyleProp,
  LayoutChangeEvent,
} from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  withRepeat,
  interpolate,
  Easing,
  useReducedMotion,
} from 'react-native-reanimated';

import { useTheme } from '../ThemeContext';
import { Text } from '../Text/Text';
import {
  createStyles,
  PROGRESS_ANIMATION_DURATION,
  PROGRESS_INDETERMINATE_DURATION,
  PROGRESS_SIZES,
  ProgressBarSize,
} from './ProgressBar.styles';

export type ProgressVariant = 'primary' | 'success' | 'warning' | 'error';

export interface ProgressBarProps {
  value?: number;
  indeterminate?: boolean;
  variant?: ProgressVariant;
  size?: ProgressBarSize;
  label?: string;
  showLabel?: boolean;
  color?: string;
  trackColor?: string;
  style?: StyleProp<ViewStyle>;
  accessibilityLabel?: string;
  testID?: string;
}

export interface CircularProgressProps {
  value?: number;
  indeterminate?: boolean;
  size?: number;
  strokeWidth?: number;
  variant?: ProgressVariant;
  color?: string;
  trackColor?: string;
  showLabel?: boolean;
  children?: React.ReactNode;
  style?: StyleProp<ViewStyle>;
  accessibilityLabel?: string;
  testID?: string;
}

const clampProgress = (value: number): number =>
  Math.min(100, Math.max(0, Number.isFinite(value) ? value : 0));

const useVariantColor = (variant: ProgressVariant, customColor?: string) => {
  const { colors } = useTheme();
  return useMemo(() => {
    if (customColor) return customColor;
    switch (variant) {
      case 'success':
        return colors.success;
      case 'warning':
        return colors.warning;
      case 'error':
        return colors.error;
      case 'primary':
      default:
        return colors.primary;
    }
  }, [variant, customColor, colors]);
};

export const ProgressBar = ({
  value = 0,
  indeterminate = false,
  variant = 'primary',
  size = 'md',
  label,
  showLabel = false,
  color,
  trackColor,
  style,
  accessibilityLabel,
  testID,
}: ProgressBarProps) => {
  const { colors } = useTheme();
  const reducedMotion = useReducedMotion();
  const styles = useMemo(() => createStyles(colors), [colors]);
  const activeColor = useVariantColor(variant, color);
  const trackHeight = PROGRESS_SIZES[size];
  const clampedValue = clampProgress(value);

  const [trackWidth, setTrackWidth] = useState(200);
  const progress = useSharedValue(clampedValue);
  const indeterminateProgress = useSharedValue(0);

  useEffect(() => {
    if (reducedMotion) {
      progress.value = clampedValue;
    } else {
      progress.value = withTiming(clampedValue, {
        duration: PROGRESS_ANIMATION_DURATION,
      });
    }
  }, [clampedValue, reducedMotion]);

  useEffect(() => {
    if (indeterminate && !reducedMotion) {
      indeterminateProgress.value = 0;
      indeterminateProgress.value = withRepeat(
        withTiming(1, {
          duration: PROGRESS_INDETERMINATE_DURATION,
          easing: Easing.linear,
        }),
        -1,
        false
      );
    } else {
      indeterminateProgress.value = 0;
    }
  }, [indeterminate, reducedMotion]);

  const handleLayout = (event: LayoutChangeEvent) => {
    const measuredWidth = event.nativeEvent.layout.width;
    if (measuredWidth > 0) {
      setTrackWidth(measuredWidth);
    }
  };

  const determinateStyle = useAnimatedStyle(() => ({
    width: `${progress.value}%`,
  }));

  const indicatorWidth = Math.max(24, trackWidth * 0.35);
  const indeterminateStyle = useAnimatedStyle(() => {
    if (reducedMotion) {
      return {
        width: '100%',
        opacity: 0.65,
        transform: [{ translateX: 0 }],
      };
    }
    const translateX = interpolate(
      indeterminateProgress.value,
      [0, 1],
      [-indicatorWidth, trackWidth]
    );
    return {
      width: indicatorWidth,
      opacity: 1,
      transform: [{ translateX }],
    };
  });

  const showHeader = Boolean(label) || (showLabel && !indeterminate);

  return (
    <View style={[styles.wrapper, style]}>
      {showHeader && (
        <View style={styles.headerRow}>
          {label ? <Text style={styles.label}>{label}</Text> : <View />}
          {showLabel && !indeterminate && (
            <Text style={styles.valueText}>{`${Math.round(clampedValue)}%`}</Text>
          )}
        </View>
      )}

      <View
        onLayout={handleLayout}
        style={[
          styles.track,
          { height: trackHeight },
          trackColor ? { backgroundColor: trackColor } : undefined,
        ]}
        accessible
        accessibilityRole="progressbar"
        accessibilityLabel={accessibilityLabel ?? label ?? 'Progress'}
        accessibilityValue={
          indeterminate
            ? { min: 0, max: 100 }
            : { min: 0, max: 100, now: Math.round(clampedValue) }
        }
        testID={testID}
      >
        <Animated.View
          style={[
            styles.fill,
            { backgroundColor: activeColor },
            indeterminate ? indeterminateStyle : determinateStyle,
          ]}
        />
      </View>
    </View>
  );
};

export const CircularProgress = ({
  value = 0,
  indeterminate = false,
  size = 48,
  strokeWidth = 5,
  variant = 'primary',
  color,
  trackColor,
  showLabel = false,
  children,
  style,
  accessibilityLabel,
  testID,
}: CircularProgressProps) => {
  const { colors } = useTheme();
  const reducedMotion = useReducedMotion();
  const styles = useMemo(() => createStyles(colors), [colors]);
  const activeColor = useVariantColor(variant, color);
  const resolvedTrackColor = trackColor ?? colors.surfaceSubtle;
  const clampedValue = clampProgress(value);
  const radius = size / 2;

  const progress = useSharedValue(clampedValue);
  const spin = useSharedValue(0);

  useEffect(() => {
    if (reducedMotion) {
      progress.value = clampedValue;
    } else {
      progress.value = withTiming(clampedValue, {
        duration: PROGRESS_ANIMATION_DURATION,
      });
    }
  }, [clampedValue, reducedMotion]);

  useEffect(() => {
    if (indeterminate && !reducedMotion) {
      spin.value = 0;
      spin.value = withRepeat(
        withTiming(360, {
          duration: PROGRESS_INDETERMINATE_DURATION,
          easing: Easing.linear,
        }),
        -1,
        false
      );
    } else {
      spin.value = 0;
    }
  }, [indeterminate, reducedMotion]);

  const rightHalfAnimatedStyle = useAnimatedStyle(() => {
    const deg = interpolate(progress.value, [0, 50], [-135, 45]);
    const clampedDeg = Math.min(45, Math.max(-135, deg));
    return {
      transform: [{ rotate: `${clampedDeg}deg` }],
    };
  });

  const leftHalfAnimatedStyle = useAnimatedStyle(() => {
    const deg = interpolate(progress.value, [50, 100], [-135, 45]);
    const clampedDeg = Math.min(45, Math.max(-135, deg));
    return {
      transform: [{ rotate: `${clampedDeg}deg` }],
      opacity: progress.value > 50 ? 1 : 0,
    };
  });

  const spinAnimatedStyle = useAnimatedStyle(() => ({
    transform: [{ rotate: `${spin.value}deg` }],
  }));

  return (
    <View
      style={[
        styles.circularContainer,
        { width: size, height: size },
        style,
      ]}
      accessible
      accessibilityRole="progressbar"
      accessibilityLabel={accessibilityLabel ?? 'Circular progress'}
      accessibilityValue={
        indeterminate
          ? { min: 0, max: 100 }
          : { min: 0, max: 100, now: Math.round(clampedValue) }
      }
      testID={testID}
    >
      {/* Background track ring */}
      <View
        style={[
          styles.circularTrack,
          {
            width: size,
            height: size,
            borderRadius: radius,
            borderWidth: strokeWidth,
            borderColor: resolvedTrackColor,
          },
        ]}
      />

      {indeterminate ? (
        <Animated.View
          style={[
            styles.circularTrack,
            {
              width: size,
              height: size,
              borderRadius: radius,
              borderWidth: strokeWidth,
              borderTopColor: activeColor,
              borderRightColor: activeColor,
              borderBottomColor: 'transparent',
              borderLeftColor: 'transparent',
            },
            spinAnimatedStyle,
          ]}
        />
      ) : (
        <>
          {/* Right half (0% -> 50%) */}
          <View
            style={[
              styles.halfClip,
              { width: radius, height: size, right: 0 },
            ]}
          >
            <Animated.View
              style={[
                styles.halfCircle,
                {
                  width: size,
                  height: size,
                  right: 0,
                  borderRadius: radius,
                  borderWidth: strokeWidth,
                  borderTopColor: activeColor,
                  borderRightColor: activeColor,
                  borderBottomColor: 'transparent',
                  borderLeftColor: 'transparent',
                },
                rightHalfAnimatedStyle,
              ]}
            />
          </View>

          {/* Left half (50% -> 100%) */}
          <View
            style={[
              styles.halfClip,
              { width: radius, height: size, left: 0 },
            ]}
          >
            <Animated.View
              style={[
                styles.halfCircle,
                {
                  width: size,
                  height: size,
                  left: 0,
                  borderRadius: radius,
                  borderWidth: strokeWidth,
                  borderBottomColor: activeColor,
                  borderLeftColor: activeColor,
                  borderTopColor: 'transparent',
                  borderRightColor: 'transparent',
                },
                leftHalfAnimatedStyle,
              ]}
            />
          </View>
        </>
      )}

      {(children || (showLabel && !indeterminate)) && (
        <View style={styles.circularCenter}>
          {children ?? (
            <Text
              style={[
                styles.circularLabel,
                { fontSize: Math.max(10, Math.round(size * 0.24)) },
              ]}
            >
              {`${Math.round(clampedValue)}%`}
            </Text>
          )}
        </View>
      )}
    </View>
  );
};

export type { ProgressBarSize };
