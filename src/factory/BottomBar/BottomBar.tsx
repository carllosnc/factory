import React, { useEffect, useMemo, useRef, useState } from 'react';
import { View, Pressable, LayoutChangeEvent } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withTiming,
  interpolateColor,
  Easing,
  useReducedMotion,
} from 'react-native-reanimated';
import { Feather } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';

import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { createStyles } from './BottomBar.styles';
import { useTheme } from '../ThemeContext';
import { spacing } from '../factory';

const AnimatedFeather = Animated.createAnimatedComponent(Feather);
const BOTTOM_BAR_DURATION = 150;
const BOTTOM_BAR_EASING = Easing.bezier(0.2, 0, 0, 1);

export interface TabItem {
  id: string;
  label: string;
  icon: keyof typeof Feather.glyphMap;
}

export interface BottomBarProps {
  tabs: TabItem[];
  activeTab: string;
  onChange: (id: string) => void;
}

const TabButton = ({
  tab,
  isActive,
  onPress,
  colors,
  styles,
}: {
  tab: TabItem;
  isActive: boolean;
  onPress: () => void;
  colors: any;
  styles: any;
}) => {
  const progress = useSharedValue(isActive ? 1 : 0);

  useEffect(() => {
    progress.value = withTiming(isActive ? 1 : 0, {
      duration: BOTTOM_BAR_DURATION,
      easing: BOTTOM_BAR_EASING,
    });
  }, [isActive]);

  const iconStyle = useAnimatedStyle(() => ({
    color: interpolateColor(
      progress.value,
      [0, 0.9, 1],
      [colors.foregroundMuted, colors.foregroundMuted, colors.onPrimary]
    ),
  }));

  const labelStyle = useAnimatedStyle(() => ({
    color: interpolateColor(
      progress.value,
      [0, 0.9, 1],
      [colors.foregroundMuted, colors.foregroundMuted, colors.primary]
    ),
  }));

  return (
    <Pressable
      onPress={onPress}
      style={styles.tabSlot}
      accessibilityRole="tab"
      accessibilityLabel={tab.label}
      accessibilityState={{ selected: isActive }}
    >
      <View style={styles.tabItem}>
        <View style={{ width: 44, height: 44, alignItems: 'center', justifyContent: 'center' }}>
          <View style={styles.iconContainer}>
            <AnimatedFeather
              name={tab.icon}
              size={20}
              style={iconStyle}
            />
          </View>
        </View>

        <Animated.Text
          numberOfLines={1}
          style={[styles.label, labelStyle]}
        >
          {tab.label}
        </Animated.Text>
      </View>
    </Pressable>
  );
};

export const BottomBar = ({
  tabs,
  activeTab,
  onChange,
}: BottomBarProps) => {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const styles = useMemo(() => createStyles(colors, insets.bottom), [colors, insets.bottom]);
  const reducedMotion = useReducedMotion();

  const [containerWidth, setContainerWidth] = useState(0);
  const activeIndex = Math.max(0, tabs.findIndex(t => t.id === activeTab));

  const horizontalPadding = spacing.s4;
  const availableWidth = containerWidth - (horizontalPadding * 2.1);
  const slotWidth = tabs.length > 0 ? availableWidth / tabs.length : 0;

  const hasMounted = useRef(false);
  const translateX = useSharedValue(0);
  const sliderOpacity = useSharedValue(1);

  useEffect(() => {
    if (containerWidth <= 0) return;
    const targetX = horizontalPadding + (activeIndex * slotWidth) + (slotWidth / 2) - 20;

    if (!hasMounted.current) {
      hasMounted.current = true;
      translateX.value = targetX;
      return;
    }

    if (reducedMotion) {
      translateX.value = targetX;
      sliderOpacity.value = 0.7;
      sliderOpacity.value = withTiming(1, { duration: BOTTOM_BAR_DURATION });
    } else {
      translateX.value = withTiming(targetX, {
        duration: BOTTOM_BAR_DURATION,
        easing: BOTTOM_BAR_EASING,
      });
    }
  }, [containerWidth, activeIndex, slotWidth, horizontalPadding, reducedMotion]);

  const onLayout = (event: LayoutChangeEvent) => {
    setContainerWidth(event.nativeEvent.layout.width);
  };

  const sliderStyle = useAnimatedStyle(() => {
    if (containerWidth === 0) return { opacity: 0 };

    return {
      width: 40,
      height: 40,
      borderRadius: 20,
      backgroundColor: colors.primary,
      position: 'absolute',
      top: spacing.s5 + 2,
      transform: [{ translateX: translateX.value }],
      opacity: sliderOpacity.value,
    };
  }, [containerWidth, colors.primary]);

  const handlePress = (id: string) => {
    if (id !== activeTab) {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      onChange(id);
    }
  };

  return (
    <View style={styles.container} onLayout={onLayout} accessibilityRole="tablist">
      {containerWidth > 0 && (
        <Animated.View style={sliderStyle} />
      )}
      {tabs.map((tab) => (
        <TabButton
          key={tab.id}
          tab={tab}
          isActive={activeTab === tab.id}
          onPress={() => handlePress(tab.id)}
          colors={colors}
          styles={styles}
        />
      ))}
    </View>
  );
};
