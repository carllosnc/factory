import React, { useMemo } from 'react';
import {
  View,
  Text,
  Pressable,
  ScrollView,
  StyleSheet,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { Feather } from '@expo/vector-icons';
import { styles as createStyles } from './Header.styles';
import { useHeader } from './useHeader';
import { useTheme } from '../ThemeContext';

interface HeaderProps {
  title: string;
  onBackPress?: () => void;
  actions?: { icon: React.ReactNode; onPress: () => void; accessibilityLabel?: string }[];
  tabs?: string[];
  activeTab?: string;
  onTabPress?: (tab: string) => void;
  statusBarStyle?: 'light' | 'dark' | 'auto' | 'inverted';
}

export const Header = ({
  title,
  onBackPress,
  actions = [],
  tabs = [],
  activeTab,
  onTabPress,
  statusBarStyle,
}: HeaderProps) => {
  const { colors, isDark } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);
  const { layout, scrollViewRef, onLayout, onTabLayout } = useHeader(activeTab);
  const resolvedStatusBarStyle = statusBarStyle ?? (isDark ? 'light' : 'dark');

  return (
    <View style={styles.container} onLayout={onLayout}>
      <StatusBar style={resolvedStatusBarStyle} />
      <View style={styles.inner}>
        <View style={styles.topSection}>
          <View style={styles.titleContainer}>
            {onBackPress && (
              <Pressable
                onPress={onBackPress}
                testID="header-back-button"
                accessibilityRole="button"
                accessibilityLabel="Back"
                style={({ pressed }) => [
                  styles.backButton,
                  { opacity: pressed ? 0.7 : 1 }
                ]}
              >
                <Feather name="chevron-left" size={24} color={colors.foreground} />
              </Pressable>
            )}
            <Text style={styles.title} numberOfLines={1}>{title}</Text>
          </View>
          <View style={styles.actions}>
            {actions.map((action, index) => (
              <Pressable
                key={index}
                onPress={action.onPress}
                accessibilityRole="button"
                accessibilityLabel={action.accessibilityLabel}
                style={({ pressed }) => [
                  styles.actionButton,
                  { opacity: pressed ? 0.7 : 1 }
                ]}
              >
                {React.isValidElement(action.icon)
                  ? React.cloneElement(action.icon as React.ReactElement<any>, {
                      color: colors.foreground,
                    })
                  : action.icon}
              </Pressable>
            ))}
          </View>
        </View>

        {tabs.length > 0 && (
          <ScrollView
            ref={scrollViewRef}
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.tabScroll}
          >
            <View style={styles.tabList}>
              {tabs.map((tab) => (
                <Pressable
                  key={tab}
                  onPress={() => onTabPress?.(tab)}
                  testID={`tab-${tab}`}
                  accessibilityRole="tab"
                  accessibilityState={{ selected: activeTab === tab }}
                  onLayout={(e) => {
                    onTabLayout(tab, e.nativeEvent.layout.x, e.nativeEvent.layout.width);
                  }}
                  style={({ pressed }) => [
                    styles.tab,
                    activeTab === tab && styles.activeTab,
                    { opacity: pressed ? 0.8 : 1 }
                  ]}
                >
                  <Text style={[styles.tabText, activeTab === tab && styles.activeTabText]}>{tab}</Text>
                </Pressable>
              ))}
            </View>
          </ScrollView>
        )}
      </View>
    </View>
  );
};
