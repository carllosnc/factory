import React, { useMemo } from 'react';
import { View, Pressable, ViewStyle, StyleProp } from 'react-native';
import { Feather } from '@expo/vector-icons';

import { useTheme } from '../ThemeContext';
import { Text } from '../Text/Text';
import { createStyles } from './Alert.styles';

export type AlertVariant = 'info' | 'success' | 'warning' | 'error';

export interface AlertAction {
  label: string;
  onPress: () => void;
}

export interface AlertProps {
  variant?: AlertVariant;
  title?: string;
  description?: string;
  children?: React.ReactNode;
  icon?: React.ReactNode;
  action?: AlertAction | React.ReactNode;
  onDismiss?: () => void;
  style?: StyleProp<ViewStyle>;
  accessibilityLabel?: string;
  testID?: string;
}

const isAlertAction = (value: AlertAction | React.ReactNode): value is AlertAction =>
  typeof value === 'object' &&
  value !== null &&
  !React.isValidElement(value) &&
  'label' in value &&
  'onPress' in value;

export const Alert = ({
  variant = 'info',
  title,
  description,
  children,
  icon,
  action,
  onDismiss,
  style,
  accessibilityLabel,
  testID,
}: AlertProps) => {
  const { colors } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);

  const variantConfig = useMemo(() => {
    switch (variant) {
      case 'success':
        return {
          backgroundColor: colors.successSubtle,
          borderColor: colors.success,
          accentColor: colors.success,
          iconName: 'check-circle' as const,
        };
      case 'warning':
        return {
          backgroundColor: colors.warningSubtle,
          borderColor: colors.warning,
          accentColor: colors.warning,
          iconName: 'alert-triangle' as const,
        };
      case 'error':
        return {
          backgroundColor: colors.errorSubtle,
          borderColor: colors.error,
          accentColor: colors.error,
          iconName: 'alert-circle' as const,
        };
      case 'info':
      default:
        return {
          backgroundColor: colors.primarySubtle,
          borderColor: colors.primary,
          accentColor: colors.primary,
          iconName: 'info' as const,
        };
    }
  }, [variant, colors]);

  return (
    <View
      style={[
        styles.container,
        {
          backgroundColor: variantConfig.backgroundColor,
          borderColor: variantConfig.borderColor,
        },
        style,
      ]}
      accessible={!action && !onDismiss}
      accessibilityRole="alert"
      accessibilityLiveRegion="polite"
      accessibilityLabel={accessibilityLabel}
      testID={testID}
    >
      <View style={styles.iconContainer}>
        {icon ?? (
          <Feather
            name={variantConfig.iconName}
            size={20}
            color={variantConfig.accentColor}
          />
        )}
      </View>

      <View style={styles.content}>
        {title && (
          <Text style={[styles.title, { color: variantConfig.accentColor }]}>
            {title}
          </Text>
        )}
        {description && <Text style={styles.description}>{description}</Text>}
        {children}
        {action && (
          <View style={styles.actionContainer}>
            {isAlertAction(action) ? (
              <Pressable
                onPress={action.onPress}
                accessibilityRole="button"
                accessibilityLabel={action.label}
                style={[
                  styles.actionButton,
                  { borderColor: variantConfig.borderColor },
                ]}
                testID={testID ? `${testID}-action` : 'alert-action'}
              >
                <Text
                  style={[styles.actionText, { color: variantConfig.accentColor }]}
                >
                  {action.label}
                </Text>
              </Pressable>
            ) : (
              action
            )}
          </View>
        )}
      </View>

      {onDismiss && (
        <Pressable
          onPress={onDismiss}
          hitSlop={8}
          accessibilityRole="button"
          accessibilityLabel="Dismiss alert"
          style={styles.dismissButton}
          testID={testID ? `${testID}-dismiss` : 'alert-dismiss'}
        >
          <Feather name="x" size={16} color={variantConfig.accentColor} />
        </Pressable>
      )}
    </View>
  );
};
