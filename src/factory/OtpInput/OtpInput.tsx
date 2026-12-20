import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  View,
  TextInput,
  TextInputProps,
  StyleProp,
  ViewStyle,
} from 'react-native';
import * as Haptics from 'expo-haptics';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  useReducedMotion,
} from 'react-native-reanimated';

import { useTheme } from '../ThemeContext';
import { Text } from '../Text/Text';
import { createStyles, OTP_SIZES, OtpInputSize } from './OtpInput.styles';

export interface OtpInputProps {
  length?: number;
  value?: string;
  defaultValue?: string;
  onChange?: (code: string) => void;
  onComplete?: (code: string) => void;
  label?: string;
  size?: OtpInputSize;
  separator?: boolean;
  secure?: boolean;
  numericOnly?: boolean;
  error?: boolean | string;
  disabled?: boolean;
  haptic?: boolean;
  autoFocus?: boolean;
  style?: StyleProp<ViewStyle>;
  accessibilityLabel?: string;
  testID?: string;
}

const sanitizeCode = (raw: string, numericOnly: boolean): string =>
  numericOnly ? raw.replace(/[^0-9]/g, '') : raw.replace(/\s+/g, '');

export const OtpInput = ({
  length = 6,
  value,
  defaultValue = '',
  onChange,
  onComplete,
  label,
  size = 'md',
  separator = false,
  secure = false,
  numericOnly = true,
  error = false,
  disabled = false,
  haptic = true,
  autoFocus = false,
  style,
  accessibilityLabel,
  testID,
}: OtpInputProps) => {
  const { colors, isDark } = useTheme();
  const reducedMotion = useReducedMotion();
  const styles = useMemo(() => createStyles(colors, isDark), [colors, isDark]);
  const sizeConfig = OTP_SIZES[size];
  const cellCount = Math.max(1, length);

  const isControlled = value !== undefined;
  const [internalValue, setInternalValue] = useState(() =>
    sanitizeCode(defaultValue, numericOnly).slice(0, cellCount)
  );
  const currentValue = (
    isControlled ? sanitizeCode(value ?? '', numericOnly) : internalValue
  ).slice(0, cellCount);

  const [focusedIndex, setFocusedIndex] = useState<number | null>(
    autoFocus ? 0 : null
  );
  const inputRefs = useRef<Array<React.ComponentRef<typeof TextInput> | null>>([]);
  const shakeX = useSharedValue(0);

  useEffect(() => {
    if (error && !reducedMotion) {
      shakeX.value = withTiming(-6, { duration: 60 }, () => {
        shakeX.value = withTiming(6, { duration: 60 }, () => {
          shakeX.value = withTiming(-4, { duration: 60 }, () => {
            shakeX.value = withTiming(0, { duration: 60 });
          });
        });
      });
    } else {
      shakeX.value = 0;
    }
  }, [error, reducedMotion]);

  const rowAnimatedStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: shakeX.value }],
  }));

  const digits = useMemo(
    () =>
      Array.from({ length: cellCount }, (_, idx) => currentValue[idx] ?? ''),
    [currentValue, cellCount]
  );

  const commitValue = (nextDigits: string[]) => {
    const nextCode = nextDigits.join('').slice(0, cellCount);
    if (!isControlled) {
      setInternalValue(nextCode);
    }
    onChange?.(nextCode);
    if (nextCode.length === cellCount && nextCode !== currentValue) {
      onComplete?.(nextCode);
    }
  };

  const focusCell = (index: number) => {
    const bounded = Math.max(0, Math.min(cellCount - 1, index));
    inputRefs.current[bounded]?.focus();
    setFocusedIndex(bounded);
  };

  const handleChangeText = (index: number, rawText: string) => {
    if (disabled) return;
    const cleaned = sanitizeCode(rawText, numericOnly);

    // Handle clearing current cell
    if (cleaned.length === 0) {
      const nextDigits = [...digits];
      nextDigits[index] = '';
      commitValue(nextDigits);
      return;
    }

    if (haptic) {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }

    // Handle paste (multiple characters)
    if (cleaned.length > 1) {
      const nextDigits = [...digits];
      const startIndex = cleaned.length >= cellCount ? 0 : index;
      for (let offset = 0; offset < cleaned.length; offset++) {
        const target = startIndex + offset;
        if (target >= cellCount) break;
        nextDigits[target] = cleaned[offset];
      }
      commitValue(nextDigits);
      const nextFocus = Math.min(cellCount - 1, startIndex + cleaned.length);
      focusCell(nextFocus);
      return;
    }

    // Single character entry
    const char = cleaned[0];
    const nextDigits = [...digits];
    nextDigits[index] = char;
    commitValue(nextDigits);

    if (index < cellCount - 1) {
      focusCell(index + 1);
    }
  };

  const handleKeyPress = (
    index: number,
    event: Parameters<NonNullable<TextInputProps['onKeyPress']>>[0]
  ) => {
    if (disabled) return;
    if (event.nativeEvent.key === 'Backspace') {
      if (!digits[index] && index > 0) {
        const nextDigits = [...digits];
        nextDigits[index - 1] = '';
        commitValue(nextDigits);
        focusCell(index - 1);
      }
    }
  };

  const separatorIndex = separator ? Math.floor(cellCount / 2) : -1;

  return (
    <View
      style={[styles.wrapper, style]}
      accessibilityLabel={
        accessibilityLabel ?? `${cellCount}-digit verification code`
      }
      testID={testID}
    >
      {label && <Text style={styles.label}>{label}</Text>}

      <Animated.View style={[styles.row, rowAnimatedStyle]}>
        {digits.map((char, index) => {
          const isFocused = focusedIndex === index && !disabled;
          const isFilled = char.length > 0;

          return (
            <React.Fragment key={index}>
              {separator && index === separatorIndex && (
                <Text style={styles.separator} accessibilityElementsHidden>
                  —
                </Text>
              )}
              <View
                style={[
                  styles.cellBox,
                  {
                    width: sizeConfig.width,
                    height: sizeConfig.height,
                  },
                  isFilled && styles.cellBoxFilled,
                  isFocused && styles.cellBoxFocused,
                  Boolean(error) && styles.cellBoxError,
                  disabled && styles.cellBoxDisabled,
                ]}
              >
                <TextInput
                  ref={(node) => {
                    inputRefs.current[index] = node;
                  }}
                  value={char}
                  onChangeText={(text) => handleChangeText(index, text)}
                  onKeyPress={(e) => handleKeyPress(index, e)}
                  onFocus={() => setFocusedIndex(index)}
                  onBlur={() =>
                    setFocusedIndex((prev) => (prev === index ? null : prev))
                  }
                  editable={!disabled}
                  secureTextEntry={secure}
                  keyboardType={numericOnly ? 'number-pad' : 'default'}
                  textContentType="oneTimeCode"
                  autoComplete="sms-otp"
                  autoFocus={autoFocus && index === 0}
                  selectTextOnFocus
                  caretHidden={disabled}
                  accessibilityLabel={`Digit ${index + 1} of ${cellCount}`}
                  accessibilityState={{ disabled }}
                  style={[
                    styles.cellInput,
                    { fontSize: sizeConfig.fontSize },
                    Boolean(error) && styles.cellInputError,
                    disabled && styles.cellInputDisabled,
                  ]}
                  testID={testID ? `${testID}-cell-${index}` : `otp-cell-${index}`}
                />
              </View>
            </React.Fragment>
          );
        })}
      </Animated.View>

      {typeof error === 'string' && error.length > 0 && (
        <Text style={styles.errorText}>{error}</Text>
      )}
    </View>
  );
};

export type { OtpInputSize };
