import React, { useMemo, useState } from 'react';
import {
  View,
  Pressable,
  TextInput,
  ScrollView,
  ViewStyle,
  StyleProp,
} from 'react-native';
import * as Haptics from 'expo-haptics';
import { Feather } from '@expo/vector-icons';
import { useReducedMotion } from 'react-native-reanimated';

import { useTheme } from '../ThemeContext';
import { Text } from '../Text/Text';
import { BottomSheet } from '../BottomSheet/BottomSheet';
import { createStyles } from './Select.styles';

export interface SelectOption<T = string> {
  label: string;
  value: T;
  subtitle?: string;
  icon?: React.ReactNode;
  disabled?: boolean;
}

interface SelectBaseProps<T = string> {
  label?: string;
  placeholder?: string;
  options: SelectOption<T>[];
  searchable?: boolean;
  searchPlaceholder?: string;
  emptyText?: string;
  error?: string | boolean;
  disabled?: boolean;
  sheetTitle?: string;
  sheetHeight?: number;
  haptic?: boolean;
  containerStyle?: StyleProp<ViewStyle>;
  accessibilityLabel?: string;
  testID?: string;
}

export interface SingleSelectProps<T = string> extends SelectBaseProps<T> {
  multiple?: false;
  value?: NoInfer<T>;
  onChange: (value: NoInfer<T>) => void;
}

export interface MultiSelectProps<T = string> extends SelectBaseProps<T> {
  multiple: true;
  value?: NoInfer<T>[];
  onChange: (value: NoInfer<T>[]) => void;
}

export type SelectProps<T = string> = SingleSelectProps<T> | MultiSelectProps<T>;

export function Select<T = string>(props: SelectProps<T>) {
  const {
    label,
    placeholder = 'Select an option',
    options,
    searchable = false,
    searchPlaceholder = 'Search...',
    emptyText = 'No options found',
    error,
    disabled = false,
    sheetTitle,
    sheetHeight = 420,
    haptic = true,
    containerStyle,
    accessibilityLabel,
    testID,
  } = props;

  const { colors } = useTheme();
  const reducedMotion = useReducedMotion();
  const styles = useMemo(() => createStyles(colors), [colors]);
  const [isOpen, setIsOpen] = useState(false);
  const [query, setQuery] = useState('');

  const isMultiple = props.multiple === true;

  const selectedValues: T[] = useMemo(() => {
    if (isMultiple) {
      return Array.isArray(props.value) ? props.value : [];
    }
    return props.value !== undefined ? [props.value] : [];
  }, [isMultiple, props.value]);

  const selectedOptions = useMemo(
    () => options.filter((opt) => selectedValues.includes(opt.value)),
    [options, selectedValues]
  );

  const filteredOptions = useMemo(() => {
    const trimmed = query.trim().toLowerCase();
    if (!trimmed) return options;
    return options.filter(
      (opt) =>
        opt.label.toLowerCase().includes(trimmed) ||
        (opt.subtitle && opt.subtitle.toLowerCase().includes(trimmed))
    );
  }, [options, query]);

  const displayText = useMemo(() => {
    if (selectedOptions.length === 0) return null;
    if (!isMultiple) return selectedOptions[0]?.label ?? null;
    return selectedOptions.map((o) => o.label).join(', ');
  }, [selectedOptions, isMultiple]);

  const handleOpen = () => {
    if (disabled) return;
    if (haptic) {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
    setQuery('');
    setIsOpen(true);
  };

  const handleClose = () => {
    setIsOpen(false);
    setQuery('');
  };

  const handleSelectOption = (option: SelectOption<T>) => {
    if (option.disabled) return;
    if (haptic) {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }

    if (props.multiple) {
      const current = Array.isArray(props.value) ? props.value : [];
      const exists = current.includes(option.value);
      const next = exists
        ? current.filter((v) => v !== option.value)
        : [...current, option.value];
      props.onChange(next);
    } else {
      props.onChange(option.value);
      handleClose();
    }
  };

  return (
    <View style={[styles.container, containerStyle]} testID={testID}>
      {label && <Text style={styles.label}>{label}</Text>}

      <Pressable
        onPress={handleOpen}
        disabled={disabled}
        accessibilityRole="combobox"
        accessibilityLabel={accessibilityLabel ?? label ?? placeholder}
        accessibilityState={{ expanded: isOpen, disabled }}
        style={({ pressed }) => [
          styles.trigger,
          isOpen && styles.triggerFocused,
          pressed && !disabled && styles.triggerPressed,
          pressed && !disabled && !reducedMotion && { transform: [{ scale: 0.98 }] },
          error ? styles.triggerError : undefined,
          disabled && styles.triggerDisabled,
        ]}
        testID={testID ? `${testID}-trigger` : 'select-trigger'}
      >
        <Text
          style={[
            styles.triggerText,
            !displayText && styles.triggerPlaceholder,
          ]}
          truncate
        >
          {displayText ?? placeholder}
        </Text>
        <Feather
          name={isOpen ? 'chevron-up' : 'chevron-down'}
          size={18}
          color={colors.foregroundMuted}
        />
      </Pressable>

      {typeof error === 'string' && error.length > 0 && (
        <Text style={styles.errorText}>{error}</Text>
      )}

      <BottomSheet isOpen={isOpen} onClose={handleClose} height={sheetHeight}>
        <View style={styles.sheetHeader}>
          <Text variant="h3" style={styles.sheetTitle} truncate>
            {sheetTitle ?? label ?? 'Select'}
          </Text>
          <Pressable
            onPress={handleClose}
            accessibilityRole="button"
            accessibilityLabel="Close selector"
            style={({ pressed }) => [
              styles.closeButton,
              pressed && { opacity: 0.7 },
            ]}
            testID={testID ? `${testID}-close` : 'select-close'}
          >
            <Feather name="x" size={16} color={colors.foregroundMuted} />
          </Pressable>
        </View>

        {searchable && (
          <View style={styles.searchContainer}>
            <Feather name="search" size={16} color={colors.foregroundMuted} />
            <TextInput
              value={query}
              onChangeText={setQuery}
              placeholder={searchPlaceholder}
              placeholderTextColor={colors.foregroundMuted}
              style={styles.searchInput}
              accessibilityLabel={searchPlaceholder}
              testID={testID ? `${testID}-search` : 'select-search'}
            />
            {query.length > 0 && (
              <Pressable
                onPress={() => setQuery('')}
                accessibilityRole="button"
                accessibilityLabel="Clear search"
                hitSlop={6}
              >
                <Feather name="x-circle" size={16} color={colors.foregroundMuted} />
              </Pressable>
            )}
          </View>
        )}

        <ScrollView
          style={styles.optionsList}
          contentContainerStyle={styles.optionsListContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {filteredOptions.length === 0 ? (
            <View style={styles.emptyContainer}>
              <Text style={styles.emptyText}>{emptyText}</Text>
            </View>
          ) : (
            filteredOptions.map((option, index) => {
              const isSelected = selectedValues.includes(option.value);
              return (
                <Pressable
                  key={`${String(option.value)}-${index}`}
                  onPress={() => handleSelectOption(option)}
                  disabled={option.disabled}
                  accessibilityRole={isMultiple ? 'checkbox' : 'radio'}
                  accessibilityLabel={option.label}
                  accessibilityState={{
                    selected: isSelected,
                    checked: isSelected,
                    disabled: Boolean(option.disabled),
                  }}
                  style={({ pressed }) => [
                    styles.optionRow,
                    isSelected && styles.optionRowSelected,
                    pressed && !option.disabled && { opacity: 0.75 },
                    option.disabled && styles.optionRowDisabled,
                  ]}
                  testID={
                    testID
                      ? `${testID}-option-${String(option.value)}`
                      : `select-option-${String(option.value)}`
                  }
                >
                  {option.icon && (
                    <View style={styles.optionIcon}>{option.icon}</View>
                  )}
                  <View style={styles.optionContent}>
                    <Text
                      style={[
                        styles.optionLabel,
                        isSelected && styles.optionLabelSelected,
                      ]}
                      truncate
                    >
                      {option.label}
                    </Text>
                    {option.subtitle && (
                      <Text style={styles.optionSubtitle} truncate>
                        {option.subtitle}
                      </Text>
                    )}
                  </View>
                  {isMultiple ? (
                    <View
                      style={[
                        styles.checkBox,
                        isSelected && styles.checkBoxSelected,
                      ]}
                    >
                      {isSelected && (
                        <Feather name="check" size={14} color={colors.onPrimary} />
                      )}
                    </View>
                  ) : (
                    isSelected && (
                      <Feather name="check" size={18} color={colors.primary} />
                    )
                  )}
                </Pressable>
              );
            })
          )}
        </ScrollView>

        {isMultiple && (
          <View style={styles.sheetFooter}>
            <Pressable
              onPress={handleClose}
              accessibilityRole="button"
              accessibilityLabel="Done selecting"
              style={({ pressed }) => [
                styles.doneButton,
                pressed && { opacity: 0.85 },
              ]}
              testID={testID ? `${testID}-done` : 'select-done'}
            >
              <Text style={styles.doneButtonText}>Done</Text>
            </Pressable>
          </View>
        )}
      </BottomSheet>
    </View>
  );
}
