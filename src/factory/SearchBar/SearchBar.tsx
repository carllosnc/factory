import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  View,
  TextInput,
  TextInputProps,
  Pressable,
  ActivityIndicator,
  StyleProp,
  ViewStyle,
  TextStyle,
} from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  interpolate,
  useReducedMotion,
} from 'react-native-reanimated';
import { Feather } from '@expo/vector-icons';

import { useTheme } from '../ThemeContext';
import { Text } from '../Text/Text';
import {
  createStyles,
  SEARCHBAR_ANIMATION_DURATION,
} from './SearchBar.styles';

export type SearchBarVariant = 'pill' | 'rounded';

export interface SearchBarProps
  extends Omit<TextInputProps, 'style' | 'value' | 'onChangeText'> {
  value: string;
  onChangeText: (text: string) => void;
  onClear?: () => void;
  onCancel?: () => void;
  variant?: SearchBarVariant;
  loading?: boolean;
  disabled?: boolean;
  showCancel?: boolean;
  cancelLabel?: string;
  error?: boolean | string;
  containerStyle?: StyleProp<ViewStyle>;
  inputStyle?: StyleProp<TextStyle>;
  clearAccessibilityLabel?: string;
  cancelAccessibilityLabel?: string;
  testID?: string;
}

export const SearchBar = ({
  value,
  onChangeText,
  onClear,
  onCancel,
  variant = 'pill',
  loading = false,
  disabled = false,
  showCancel = true,
  cancelLabel = 'Cancel',
  error = false,
  placeholder = 'Search...',
  containerStyle,
  inputStyle,
  accessibilityLabel,
  clearAccessibilityLabel = 'Clear search',
  cancelAccessibilityLabel,
  onFocus,
  onBlur,
  testID,
  ...rest
}: SearchBarProps) => {
  const { colors } = useTheme();
  const reducedMotion = useReducedMotion();
  const styles = useMemo(() => createStyles(colors), [colors]);
  const inputRef = useRef<React.ComponentRef<typeof TextInput>>(null);
  const [isFocused, setIsFocused] = useState(false);

  const hasValue = value.length > 0;
  const clearProgress = useSharedValue(hasValue ? 1 : 0);
  const cancelProgress = useSharedValue(0);

  useEffect(() => {
    clearProgress.value = withTiming(hasValue && !loading && !disabled ? 1 : 0, {
      duration: SEARCHBAR_ANIMATION_DURATION,
    });
  }, [hasValue, loading, disabled]);

  useEffect(() => {
    cancelProgress.value = withTiming(isFocused && showCancel ? 1 : 0, {
      duration: SEARCHBAR_ANIMATION_DURATION,
    });
  }, [isFocused, showCancel]);

  const clearAnimatedStyle = useAnimatedStyle(() => ({
    opacity: clearProgress.value,
    transform: [
      {
        scale: reducedMotion
          ? 1
          : interpolate(clearProgress.value, [0, 1], [0.8, 1]),
      },
    ],
  }));

  const cancelAnimatedStyle = useAnimatedStyle(() => ({
    opacity: cancelProgress.value,
    transform: [
      {
        translateX: reducedMotion
          ? 0
          : interpolate(cancelProgress.value, [0, 1], [12, 0]),
      },
    ],
  }));

  const handleFocus: NonNullable<TextInputProps['onFocus']> = (event) => {
    setIsFocused(true);
    onFocus?.(event);
  };

  const handleBlur: NonNullable<TextInputProps['onBlur']> = (event) => {
    setIsFocused(false);
    onBlur?.(event);
  };

  const handleClear = () => {
    if (disabled) return;
    onChangeText('');
    onClear?.();
  };

  const handleCancel = () => {
    if (disabled) return;
    onChangeText('');
    inputRef.current?.blur();
    setIsFocused(false);
    onCancel?.();
  };

  const iconColor = error
    ? colors.error
    : isFocused
      ? colors.primary
      : colors.foregroundMuted;

  return (
    <View style={[styles.wrapper, containerStyle]} testID={testID}>
      <View style={styles.row}>
        <View
          style={[
            styles.inputContainer,
            variant === 'pill' ? styles.pill : styles.rounded,
            isFocused && styles.focused,
            Boolean(error) && styles.error,
            disabled && styles.disabled,
          ]}
        >
          <Feather name="search" size={18} color={iconColor} />

          <TextInput
            ref={inputRef}
            value={value}
            onChangeText={onChangeText}
            placeholder={placeholder}
            placeholderTextColor={colors.foregroundMuted}
            editable={!disabled}
            returnKeyType="search"
            autoCorrect={false}
            onFocus={handleFocus}
            onBlur={handleBlur}
            accessibilityLabel={accessibilityLabel ?? placeholder}
            style={[styles.input, inputStyle]}
            testID={testID ? `${testID}-input` : 'searchbar-input'}
            {...rest}
          />

          {loading ? (
            <ActivityIndicator
              size="small"
              color={colors.primary}
              accessibilityLabel="Searching"
              testID={testID ? `${testID}-loading` : 'searchbar-loading'}
            />
          ) : (
            hasValue &&
            !disabled && (
              <Animated.View style={clearAnimatedStyle}>
                <Pressable
                  onPress={handleClear}
                  hitSlop={6}
                  accessibilityRole="button"
                  accessibilityLabel={clearAccessibilityLabel}
                  style={({ pressed }) => [
                    styles.clearButton,
                    pressed &&
                      (reducedMotion
                        ? { opacity: 0.7 }
                        : { opacity: 0.75, transform: [{ scale: 0.96 }] }),
                  ]}
                  testID={testID ? `${testID}-clear` : 'searchbar-clear'}
                >
                  <Feather name="x-circle" size={16} color={colors.foregroundMuted} />
                </Pressable>
              </Animated.View>
            )
          )}
        </View>

        {showCancel && isFocused && !disabled && (
          <Animated.View style={[styles.cancelWrapper, cancelAnimatedStyle]}>
            <Pressable
              onPress={handleCancel}
              accessibilityRole="button"
              accessibilityLabel={cancelAccessibilityLabel ?? cancelLabel}
              style={({ pressed }) => [
                styles.cancelButton,
                pressed &&
                  (reducedMotion
                    ? { opacity: 0.7 }
                    : { opacity: 0.75, transform: [{ scale: 0.96 }] }),
              ]}
              testID={testID ? `${testID}-cancel` : 'searchbar-cancel'}
            >
              <Text style={styles.cancelText}>{cancelLabel}</Text>
            </Pressable>
          </Animated.View>
        )}
      </View>

      {typeof error === 'string' && error.length > 0 && (
        <Text style={styles.errorText}>{error}</Text>
      )}
    </View>
  );
};
