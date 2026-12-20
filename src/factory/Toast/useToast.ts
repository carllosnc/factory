import React, { createContext, useContext, useState, useCallback, useEffect } from 'react';
import { LayoutChangeEvent } from 'react-native';
import {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  runOnJS,
  Easing,
  useReducedMotion,
} from 'react-native-reanimated';
import { useTheme } from '../ThemeContext';
import { colors as tokens } from '../factory';

export type ToastVariant = 'success' | 'error' | 'message' | 'info' | 'normal';

export interface ToastOptions {
  title: string;
  message?: string;
  description?: string;
  type?: ToastVariant;
  variant?: ToastVariant;
  duration?: number;
  icon?: any;
}

export interface ToastData extends ToastOptions {
  id: string;
}

interface ToastContextType {
  showToast: (options: ToastOptions) => void;
}

export const ToastContext = createContext<ToastContextType | undefined>(undefined);

export const useToast = () => {
  const context = useContext(ToastContext);
  if (!context) {
    throw new Error('useToast must be used within a ToastProvider');
  }
  return context;
};

export const useToastProvider = () => {
  const [toasts, setToasts] = useState<ToastData[]>([]);

  const removeToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const showToast = useCallback((options: ToastOptions) => {
    const id = Math.random().toString(36).substring(7);
    setToasts((prev) => [{ ...options, id }, ...prev]);
  }, []);

  return {
    toasts,
    showToast,
    removeToast,
  };
};

export interface UseToastItemProps extends ToastOptions {
  id: string;
  index?: number;
  onHide?: (id: string) => void;
  visible?: boolean;
}

const TOAST_ENTER_DURATION = 250;
const TOAST_EXIT_DURATION = 150;
const TOAST_ENTER_EASING = Easing.bezier(0.2, 0, 0, 1);
const TOAST_EXIT_EASING = Easing.out(Easing.ease);

export const useToastItem = ({
  id,
  message,
  description,
  type,
  variant,
  duration = 4000,
  index = 0,
  onHide,
  visible = true,
  icon,
}: UseToastItemProps) => {
  const { colors, isDark } = useTheme();
  const reducedMotion = useReducedMotion();
  const [contentHeight, setContentHeight] = useState(80);
  const stackOffset = index * 10;
  const targetY = 60 - stackOffset;
  const translateY = useSharedValue(reducedMotion ? targetY : targetY - 16);
  const opacity = useSharedValue(0);
  const scale = useSharedValue(reducedMotion ? 1 : 0.96);

  const displayMessage = message || description || '';
  const displayVariant = variant || type || 'normal';

  useEffect(() => {
    if (visible && onHide) {
      const timer = setTimeout(() => {
        if (!reducedMotion) {
          translateY.value = withTiming(targetY - 12, {
            duration: TOAST_EXIT_DURATION,
            easing: TOAST_EXIT_EASING,
          });
        }
        opacity.value = withTiming(
          0,
          { duration: TOAST_EXIT_DURATION, easing: TOAST_EXIT_EASING },
          () => {
            if (onHide) runOnJS(onHide)(id);
          }
        );
      }, duration);

      return () => clearTimeout(timer);
    }
  }, [visible, duration, id, onHide, reducedMotion, targetY]);

  useEffect(() => {
    const isVisible = visible && index < 3;
    const stackScale = 1 - index * 0.05;

    if (reducedMotion) {
      translateY.value = targetY;
      scale.value = stackScale;
      opacity.value = withTiming(isVisible ? 1 : 0, {
        duration: TOAST_EXIT_DURATION,
      });
      return;
    }

    if (isVisible) {
      translateY.value = withTiming(targetY, {
        duration: TOAST_ENTER_DURATION,
        easing: TOAST_ENTER_EASING,
      });
      opacity.value = withTiming(1, {
        duration: TOAST_ENTER_DURATION,
        easing: TOAST_ENTER_EASING,
      });
      scale.value = withTiming(stackScale, {
        duration: TOAST_ENTER_DURATION,
        easing: TOAST_ENTER_EASING,
      });
    } else {
      translateY.value = withTiming(targetY - 12, {
        duration: TOAST_EXIT_DURATION,
        easing: TOAST_EXIT_EASING,
      });
      opacity.value = withTiming(0, {
        duration: TOAST_EXIT_DURATION,
        easing: TOAST_EXIT_EASING,
      });
      scale.value = withTiming(0.96, {
        duration: TOAST_EXIT_DURATION,
        easing: TOAST_EXIT_EASING,
      });
    }
  }, [index, visible, reducedMotion, targetY]);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [
      { translateY: translateY.value },
      { scale: scale.value },
    ],
    opacity: opacity.value,
    zIndex: 1000 - index,
  }));

  const onLayout = (e: LayoutChangeEvent) => {
    setContentHeight(e.nativeEvent.layout.height);
  };

  const getThemeData = () => {
    let baseTheme;
    switch (displayVariant) {
      case 'success':
        baseTheme = {
          backgroundColor: isDark ? tokens.success.t900 : tokens.success.t600,
          icon: 'checkmark-circle' as const,
          iconColor: tokens.base.t50,
          textColor: tokens.base.t50,
          secondaryTextColor: `${tokens.base.t50}CC`,
          strokeColor: 'rgba(255,255,255,0.2)',
        };
        break;
      case 'error':
        baseTheme = {
          backgroundColor: isDark ? tokens.error.t900 : tokens.error.t600,
          icon: 'alert-circle' as const,
          iconColor: tokens.base.t50,
          textColor: tokens.base.t50,
          secondaryTextColor: `${tokens.base.t50}CC`,
          strokeColor: 'rgba(255,255,255,0.2)',
        };
        break;
      case 'info':
      case 'message':
        baseTheme = {
          backgroundColor: isDark ? tokens.primary.t900 : tokens.primary.t600,
          icon: 'information-circle' as const,
          iconColor: tokens.base.t50,
          textColor: tokens.base.t50,
          secondaryTextColor: `${tokens.base.t50}CC`,
          strokeColor: 'rgba(255,255,255,0.2)',
        };
        break;
      case 'normal':
      default:
        baseTheme = {
          backgroundColor: colors.foreground,
          icon: 'notifications' as const,
          iconColor: colors.background,
          textColor: colors.background,
          secondaryTextColor: `${colors.background}CC`,
          strokeColor: isDark ? 'rgba(0,0,0,0.1)' : 'rgba(255,255,255,0.1)',
        };
        break;
    }

    if (icon) {
      baseTheme.icon = icon;
    }

    return baseTheme;
  };

  return {
    contentHeight,
    animatedStyle,
    onLayout,
    theme: getThemeData(),
    displayMessage,
  };
};
