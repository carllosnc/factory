import React, { useEffect, useMemo } from 'react';
import {
  View,
  ViewStyle,
  StyleProp,
  DimensionValue,
} from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withRepeat,
  withTiming,
  interpolateColor,
  interpolate,
  Easing,
} from 'react-native-reanimated';

import { rounded, RoundedScale, spacing } from '../factory';
import { useTheme } from '../ThemeContext';
import {
  createStyles,
  getSkeletonPalette,
  SKELETON_SHIMMER_DURATION,
} from './Skeleton.styles';

export type SkeletonVariant = 'rect' | 'circle' | 'text';

export interface SkeletonProps {
  variant?: SkeletonVariant;
  width?: DimensionValue;
  height?: DimensionValue;
  size?: number;
  rounded?: RoundedScale;
  animated?: boolean;
  style?: StyleProp<ViewStyle>;
  accessibilityLabel?: string;
  testID?: string;
}

export interface SkeletonTextProps {
  lines?: number;
  lineHeight?: number;
  gap?: number;
  lastLineWidth?: DimensionValue;
  animated?: boolean;
  style?: StyleProp<ViewStyle>;
  testID?: string;
}

export const Skeleton = ({
  variant = 'rect',
  width,
  height,
  size = 48,
  rounded: roundedToken,
  animated = true,
  style,
  accessibilityLabel = 'Loading content',
  testID,
}: SkeletonProps) => {
  const { colors, isDark } = useTheme();
  const styles = useMemo(() => createStyles(colors, isDark), [colors, isDark]);
  const palette = useMemo(
    () => getSkeletonPalette(colors, isDark),
    [colors, isDark]
  );

  const progress = useSharedValue(0);

  useEffect(() => {
    if (animated) {
      progress.value = withRepeat(
        withTiming(1, {
          duration: SKELETON_SHIMMER_DURATION,
          easing: Easing.linear,
        }),
        -1,
        true
      );
    } else {
      progress.value = 0;
    }
  }, [animated]);

  const animatedStyle = useAnimatedStyle(() => {
    if (!animated) {
      return {
        backgroundColor: palette.base,
        opacity: 1,
      };
    }

    return {
      backgroundColor: interpolateColor(
        progress.value,
        [0, 1],
        [palette.base, palette.highlight]
      ),
      opacity: interpolate(progress.value, [0, 1], [0.65, 1]),
    };
  });

  const resolvedWidth: DimensionValue =
    width ?? (variant === 'circle' ? size : '100%');
  const resolvedHeight: DimensionValue =
    height ?? (variant === 'circle' ? size : variant === 'text' ? 14 : 100);
  const resolvedRadius =
    roundedToken !== undefined
      ? rounded[roundedToken]
      : variant === 'circle'
        ? rounded.full
        : variant === 'text'
          ? rounded.sm
          : rounded.md;

  return (
    <Animated.View
      style={[
        styles.base,
        {
          width: resolvedWidth,
          height: resolvedHeight,
          borderRadius: resolvedRadius,
        },
        animatedStyle,
        style,
      ]}
      accessible
      accessibilityRole="progressbar"
      accessibilityLabel={accessibilityLabel}
      accessibilityState={{ busy: true }}
      testID={testID}
    />
  );
};

export const SkeletonText = ({
  lines = 3,
  lineHeight = 14,
  gap = spacing.s5,
  lastLineWidth = '65%',
  animated = true,
  style,
  testID,
}: SkeletonTextProps) => {
  const { colors, isDark } = useTheme();
  const styles = useMemo(() => createStyles(colors, isDark), [colors, isDark]);
  const lineCount = Math.max(1, lines);

  return (
    <View style={[styles.textGroup, { gap }, style]} testID={testID}>
      {Array.from({ length: lineCount }).map((_, index) => {
        const isLast = lineCount > 1 && index === lineCount - 1;
        return (
          <Skeleton
            key={index}
            variant="text"
            height={lineHeight}
            width={isLast ? lastLineWidth : '100%'}
            animated={animated}
            testID={testID ? `${testID}-line-${index}` : `skeleton-line-${index}`}
          />
        );
      })}
    </View>
  );
};
