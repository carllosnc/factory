import React, { useMemo, useState, useEffect, useRef } from 'react';
import { View, Pressable, LayoutChangeEvent } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withTiming,
  Easing,
  useReducedMotion,
} from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';

import { createStyles } from './Tabs.styles';
import { useTheme } from '../ThemeContext';
import { Text } from '../Text/Text';

export interface TabsProps {
  tabs: string[];
  activeTab: number;
  onChange: (index: number) => void;
}

const TABS_DURATION = 150;
const TABS_EASING = Easing.bezier(0.2, 0, 0, 1);

export const Tabs = ({
  tabs,
  activeTab,
  onChange,
}: TabsProps) => {
  const { colors, isDark } = useTheme();
  const styles = useMemo(() => createStyles(colors, isDark), [colors, isDark]);
  const reducedMotion = useReducedMotion();

  const [containerWidth, setContainerWidth] = useState(0);
  const indicatorWidth = containerWidth > 0 ? (containerWidth - 10) / tabs.length : 0; // 8px padding + 2px border

  const hasMounted = useRef(false);
  const animatedIndex = useSharedValue(activeTab);
  const indicatorOpacity = useSharedValue(1);

  useEffect(() => {
    if (!hasMounted.current) {
      hasMounted.current = true;
      animatedIndex.value = activeTab;
      return;
    }

    if (reducedMotion) {
      animatedIndex.value = activeTab;
      indicatorOpacity.value = 0.7;
      indicatorOpacity.value = withTiming(1, { duration: TABS_DURATION });
    } else {
      animatedIndex.value = withTiming(activeTab, {
        duration: TABS_DURATION,
        easing: TABS_EASING,
      });
    }
  }, [activeTab, reducedMotion]);

  const onLayout = (event: LayoutChangeEvent) => {
    setContainerWidth(event.nativeEvent.layout.width);
  };

  const indicatorStyle = useAnimatedStyle(() => {
    if (containerWidth === 0) return { opacity: 0 };

    return {
      width: indicatorWidth,
      transform: [
        {
          translateX: animatedIndex.value * indicatorWidth + 4,
        },
      ],
      opacity: indicatorOpacity.value,
    };
  }, [containerWidth, indicatorWidth]);

  const handlePress = (index: number) => {
    if (index !== activeTab) {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      onChange(index);
    }
  };

  return (
    <View style={styles.container} onLayout={onLayout} accessibilityRole="tablist">
      {containerWidth > 0 && (
        <Animated.View style={[styles.indicator, indicatorStyle]} />
      )}
      {tabs.map((tab, index) => (
        <Pressable
          key={tab}
          style={styles.tab}
          onPress={() => handlePress(index)}
          accessibilityRole="tab"
          accessibilityState={{ selected: activeTab === index }}
        >
          <Text
            style={[
              styles.tabText,
              activeTab === index && styles.activeTabText,
            ]}
          >
            {tab}
          </Text>
        </Pressable>
      ))}
    </View>
  );
};
