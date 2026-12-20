import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  View,
  Pressable,
  LayoutChangeEvent,
  StyleProp,
  ViewStyle,
} from 'react-native';
import * as Haptics from 'expo-haptics';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  Easing,
  useReducedMotion,
} from 'react-native-reanimated';

import { useTheme } from '../ThemeContext';
import { Text } from '../Text/Text';
import {
  createStyles,
  SEGMENTED_ANIMATION_DURATION,
  SEGMENTED_SIZES,
  SEGMENTED_TRACK_PADDING,
  SegmentedControlSize,
} from './SegmentedControl.styles';

export interface SegmentedControlOption<T = string> {
  label: string;
  value: T;
  icon?: React.ReactNode;
  disabled?: boolean;
}

export interface SegmentedControlProps<T = string> {
  options: (SegmentedControlOption<T> | T)[];
  value?: NoInfer<T>;
  onChange: (value: NoInfer<T>, index: number) => void;
  size?: SegmentedControlSize;
  disabled?: boolean;
  error?: boolean | string;
  haptic?: boolean;
  role?: 'tab' | 'radio';
  style?: StyleProp<ViewStyle>;
  accessibilityLabel?: string;
  testID?: string;
}

function normalizeOption<T>(
  item: SegmentedControlOption<T> | T
): SegmentedControlOption<T> {
  if (
    typeof item === 'object' &&
    item !== null &&
    'label' in item &&
    'value' in item
  ) {
    return item as SegmentedControlOption<T>;
  }
  return {
    label: String(item),
    value: item as T,
  };
}

const SEGMENTED_EASING = Easing.bezier(0.2, 0, 0, 1);

export function SegmentedControl<T = string>({
  options,
  value,
  onChange,
  size = 'md',
  disabled = false,
  error = false,
  haptic = true,
  role = 'tab',
  style,
  accessibilityLabel,
  testID,
}: SegmentedControlProps<T>) {
  const { colors, isDark } = useTheme();
  const styles = useMemo(() => createStyles(colors, isDark), [colors, isDark]);
  const sizeConfig = SEGMENTED_SIZES[size];
  const reducedMotion = useReducedMotion();

  const normalizedOptions = useMemo(
    () => options.map(normalizeOption),
    [options]
  );

  const selectedIndex = useMemo(() => {
    const idx = normalizedOptions.findIndex((opt) => opt.value === value);
    return idx >= 0 ? idx : 0;
  }, [normalizedOptions, value]);

  const [trackWidth, setTrackWidth] = useState(0);
  const count = Math.max(1, normalizedOptions.length);
  const innerWidth = Math.max(0, trackWidth - SEGMENTED_TRACK_PADDING * 2 - 2);
  const segmentWidth = innerWidth / count;

  const hasMounted = useRef(false);
  const translateX = useSharedValue(0);
  const thumbOpacity = useSharedValue(1);

  useEffect(() => {
    if (segmentWidth <= 0) return;
    const targetX = selectedIndex * segmentWidth;

    if (!hasMounted.current) {
      hasMounted.current = true;
      translateX.value = targetX;
      return;
    }

    if (reducedMotion) {
      translateX.value = targetX;
      thumbOpacity.value = 0.7;
      thumbOpacity.value = withTiming(1, {
        duration: SEGMENTED_ANIMATION_DURATION,
      });
    } else {
      translateX.value = withTiming(targetX, {
        duration: SEGMENTED_ANIMATION_DURATION,
        easing: SEGMENTED_EASING,
      });
    }
  }, [selectedIndex, segmentWidth, reducedMotion]);

  const handleLayout = (event: LayoutChangeEvent) => {
    const measuredWidth = event.nativeEvent.layout.width;
    if (measuredWidth > 0 && measuredWidth !== trackWidth) {
      setTrackWidth(measuredWidth);
    }
  };

  const thumbAnimatedStyle = useAnimatedStyle(() => ({
    width: segmentWidth,
    opacity: thumbOpacity.value,
    transform: [{ translateX: translateX.value }],
  }));

  const handleSelect = (option: SegmentedControlOption<T>, index: number) => {
    if (disabled || option.disabled) return;
    if (index === selectedIndex && option.value === value) return;
    if (haptic) {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
    onChange(option.value, index);
  };

  return (
    <View style={[styles.wrapper, style]}>
      <View
        onLayout={handleLayout}
        style={[
          styles.track,
          { height: sizeConfig.height },
          Boolean(error) && styles.trackError,
        ]}
        accessibilityRole={role === 'radio' ? 'radiogroup' : 'tablist'}
        accessibilityLabel={accessibilityLabel}
        testID={testID}
      >
        {segmentWidth > 0 && (
          <Animated.View
            style={[
              styles.thumb,
              disabled && styles.thumbDisabled,
              thumbAnimatedStyle,
            ]}
            pointerEvents="none"
            testID={testID ? `${testID}-thumb` : 'segmented-thumb'}
          />
        )}

        {normalizedOptions.map((option, index) => {
          const isSelected = index === selectedIndex;
          const isSegmentDisabled = disabled || Boolean(option.disabled);
          const textColor = isSelected ? colors.foreground : colors.foregroundMuted;

          return (
            <Pressable
              key={`${String(option.value)}-${index}`}
              onPress={() => handleSelect(option, index)}
              disabled={isSegmentDisabled}
              accessibilityRole={role}
              accessibilityLabel={option.label}
              accessibilityState={
                role === 'radio'
                  ? {
                      checked: isSelected,
                      selected: isSelected,
                      disabled: isSegmentDisabled,
                    }
                  : { selected: isSelected, disabled: isSegmentDisabled }
              }
              style={styles.segment}
              testID={
                testID
                  ? `${testID}-option-${index}`
                  : `segmented-option-${index}`
              }
            >
              {({ pressed }) => (
                <View
                  style={[
                    styles.segmentInner,
                    isSegmentDisabled && styles.segmentContentDisabled,
                    pressed &&
                      !isSegmentDisabled &&
                      (reducedMotion
                        ? { opacity: 0.7 }
                        : { opacity: 0.75, transform: [{ scale: 0.96 }] }),
                  ]}
                >
                  {option.icon &&
                    (React.isValidElement(option.icon)
                      ? React.cloneElement(
                          option.icon as React.ReactElement<any>,
                          {
                            size: sizeConfig.iconSize,
                            color: textColor,
                            strokeWidth:
                              (option.icon.props as any)?.strokeWidth ??
                              (isSelected ? 2 : 1.75),
                          }
                        )
                      : option.icon)}
                  <Text
                    style={[
                      styles.label,
                      {
                        fontSize: sizeConfig.fontSize,
                        lineHeight: Math.round(sizeConfig.fontSize * 1.25),
                        textAlignVertical: 'center',
                      },
                      isSelected && styles.activeLabel,
                    ]}
                    truncate
                  >
                    {option.label}
                  </Text>
                </View>
              )}
            </Pressable>
          );
        })}
      </View>

      {typeof error === 'string' && error.length > 0 && (
        <Text style={styles.errorText}>{error}</Text>
      )}
    </View>
  );
}

export type { SegmentedControlSize };
