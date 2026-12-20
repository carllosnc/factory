import React from 'react';
import { StyleSheet } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Header, ListTile, ListTileGroup, spacing, useTheme, Text, Page, typography } from '../factory';
import { Feather } from '@expo/vector-icons';

type RootStackParamList = {
  Home: undefined;
  Buttons: undefined;
  Tabs: undefined;
  BottomSheet: undefined;
  ListTiles: undefined;
  IconButtons: undefined;
  Typography: undefined;
  Dividers: undefined;
  Selection: undefined;
  Inputs: undefined;
  Sliders: undefined;
  BottomBar: undefined;
  Spinners: undefined;
  Drawer: undefined;
  Accordions: undefined;
  Toasts: undefined;
  Modal: undefined;
  Cards: undefined;
  Avatars: undefined;
  Badges: undefined;
  Chips: undefined;
  Select: undefined;
  Alerts: undefined;
  Skeletons: undefined;
  Progress: undefined;
  SegmentedControl: undefined;
  SearchBar: undefined;
  OtpInput: undefined;
  EmptyState: undefined;
};

type NavigationProp = NativeStackNavigationProp<RootStackParamList, 'Home'>;

export const HomeScreen = () => {
  const navigation = useNavigation<NavigationProp>();
  const { colors, isDark, toggleTheme } = useTheme();

  return (
    <Page
      scrollable
      contentContainerStyle={styles.content}
      header={
        <Header
          title="Factory Design System"
          actions={[
            {
              icon: <Feather name={isDark ? 'sun' : 'moon'} size={20} color={colors.foreground} />,
              onPress: toggleTheme,
              accessibilityLabel: isDark ? 'Switch to light mode' : 'Switch to dark mode',
            },
          ]}
        />
      }
    >
      <Text variant="h2" style={{ marginBottom: spacing.s5 }}>Components</Text>
      <ListTileGroup>
        <ListTile
          title="Buttons Gallery"
          subtitle="View all interactive button variants"
          leftIcon={<Feather name="grid" size={18} color={colors.foreground} />}
          rightIcon={<Feather name="chevron-right" size={18} color={colors.muted} />}
          iconWrapper
          onPress={() => navigation.navigate('Buttons')}
          divider
        />
        <ListTile
          title="Input Fields"
          subtitle="Text inputs with labels and errors"
          leftIcon={<Feather name="edit-3" size={18} color={colors.foreground} />}
          rightIcon={<Feather name="chevron-right" size={18} color={colors.muted} />}
          iconWrapper
          onPress={() => navigation.navigate('Inputs')}
          divider
        />
        <ListTile
          title="Selection Controls"
          subtitle="Checkboxes, Radios, and Switches"
          leftIcon={<Feather name="check-square" size={18} color={colors.foreground} />}
          rightIcon={<Feather name="chevron-right" size={18} color={colors.muted} />}
          iconWrapper
          onPress={() => navigation.navigate('Selection')}
          divider
        />
        <ListTile
          title="Sliders"
          subtitle="Premium Skia sliders with haptics"
          leftIcon={<Feather name="sliders" size={18} color={colors.foreground} />}
          rightIcon={<Feather name="chevron-right" size={18} color={colors.muted} />}
          iconWrapper
          onPress={() => navigation.navigate('Sliders')}
          divider
        />
        <ListTile
          title="Bottom Sheet"
          subtitle="Gesture-driven sliding panels"
          leftIcon={<Feather name="maximize-2" size={18} color={colors.foreground} />}
          rightIcon={<Feather name="chevron-right" size={18} color={colors.muted} />}
          iconWrapper
          onPress={() => navigation.navigate('BottomSheet')}
          divider
        />
        <ListTile
          title="Bottom Navigation"
          subtitle="Animated bottom bar with sliding labels"
          leftIcon={<Feather name="navigation" size={18} color={colors.foreground} />}
          rightIcon={<Feather name="chevron-right" size={18} color={colors.muted} />}
          iconWrapper
          onPress={() => navigation.navigate('BottomBar')}
          divider
        />
        <ListTile
          title="Tabs & Segmented Control"
          subtitle="Navigation and selection components"
          leftIcon={<Feather name="columns" size={18} color={colors.foreground} />}
          rightIcon={<Feather name="chevron-right" size={18} color={colors.muted} />}
          iconWrapper
          onPress={() => navigation.navigate('Tabs')}
          divider
        />
        <ListTile
          title="ListTile Components"
          subtitle="Showcase of interactive list items"
          leftIcon={<Feather name="align-justify" size={18} color={colors.foreground} />}
          rightIcon={<Feather name="chevron-right" size={18} color={colors.muted} />}
          iconWrapper
          onPress={() => navigation.navigate('ListTiles')}
          divider
        />
        <ListTile
          title="Icon Buttons"
          subtitle="Buttons with badges and labels"
          leftIcon={<Feather name="command" size={18} color={colors.foreground} />}
          rightIcon={<Feather name="chevron-right" size={18} color={colors.muted} />}
          iconWrapper
          onPress={() => navigation.navigate('IconButtons')}
          divider
        />
        <ListTile
          title="Typography & Text"
          subtitle="Text variants and truncation"
          leftIcon={<Feather name="type" size={18} color={colors.foreground} />}
          rightIcon={<Feather name="chevron-right" size={18} color={colors.muted} />}
          iconWrapper
          onPress={() => navigation.navigate('Typography')}
          divider
        />
        <ListTile
          title="Dividers"
          subtitle="Horizontal and vertical separators"
          leftIcon={<Feather name="minus" size={18} color={colors.foreground} />}
          rightIcon={<Feather name="chevron-right" size={18} color={colors.muted} />}
          iconWrapper
          onPress={() => navigation.navigate('Dividers')}
          divider
        />
        <ListTile
          title="Spinners & Loading"
          subtitle="Skia powered loading indicators"
          leftIcon={<Feather name="loader" size={18} color={colors.foreground} />}
          rightIcon={<Feather name="chevron-right" size={18} color={colors.muted} />}
          iconWrapper
          onPress={() => (navigation as any).navigate('Spinners')}
          divider
        />
        <ListTile
          title="Drawer"
          subtitle="Swipeable side panels"
          leftIcon={<Feather name="sidebar" size={18} color={colors.foreground} />}
          rightIcon={<Feather name="chevron-right" size={18} color={colors.muted} />}
          iconWrapper
          onPress={() => navigation.navigate('Drawer')}
          divider
        />
        <ListTile
          title="Accordions"
          subtitle="Expandable content panels"
          leftIcon={<Feather name="list" size={18} color={colors.foreground} />}
          rightIcon={<Feather name="chevron-right" size={18} color={colors.muted} />}
          iconWrapper
          onPress={() => navigation.navigate('Accordions')}
          divider
        />
        <ListTile
          title="Toasts"
          subtitle="Status notifications and alerts"
          leftIcon={<Feather name="bell" size={18} color={colors.foreground} />}
          rightIcon={<Feather name="chevron-right" size={18} color={colors.muted} />}
          iconWrapper
          onPress={() => navigation.navigate('Toasts')}
          divider
        />
        <ListTile
          title="Modal"
          subtitle="Centered overlay dialogs"
          leftIcon={<Feather name="maximize" size={18} color={colors.foreground} />}
          rightIcon={<Feather name="chevron-right" size={18} color={colors.muted} />}
          iconWrapper
          onPress={() => navigation.navigate('Modal')}
          divider
        />
        <ListTile
          title="Cards"
          subtitle="Elevated, outlined, and filled containers"
          leftIcon={<Feather name="credit-card" size={18} color={colors.foreground} />}
          rightIcon={<Feather name="chevron-right" size={18} color={colors.muted} />}
          iconWrapper
          onPress={() => navigation.navigate('Cards')}
          divider
        />
        <ListTile
          title="Avatars"
          subtitle="Photos, initials, status dots, and groups"
          leftIcon={<Feather name="user" size={18} color={colors.foreground} />}
          rightIcon={<Feather name="chevron-right" size={18} color={colors.muted} />}
          iconWrapper
          onPress={() => navigation.navigate('Avatars')}
          divider
        />
        <ListTile
          title="Badges"
          subtitle="Semantic pills, dots, and numeric counts"
          leftIcon={<Feather name="award" size={18} color={colors.foreground} />}
          rightIcon={<Feather name="chevron-right" size={18} color={colors.muted} />}
          iconWrapper
          onPress={() => navigation.navigate('Badges')}
          divider
        />
        <ListTile
          title="Chips"
          subtitle="Selectable and removable filter pills"
          leftIcon={<Feather name="tag" size={18} color={colors.foreground} />}
          rightIcon={<Feather name="chevron-right" size={18} color={colors.muted} />}
          iconWrapper
          onPress={() => navigation.navigate('Chips')}
          divider
        />
        <ListTile
          title="Select"
          subtitle="Single and multi-choice bottom sheet pickers"
          leftIcon={<Feather name="chevron-down" size={18} color={colors.foreground} />}
          rightIcon={<Feather name="chevron-right" size={18} color={colors.muted} />}
          iconWrapper
          onPress={() => navigation.navigate('Select')}
          divider
        />
        <ListTile
          title="Alerts"
          subtitle="Inline info, success, warning, and error banners"
          leftIcon={<Feather name="alert-circle" size={18} color={colors.foreground} />}
          rightIcon={<Feather name="chevron-right" size={18} color={colors.muted} />}
          iconWrapper
          onPress={() => navigation.navigate('Alerts')}
          divider
        />
        <ListTile
          title="Skeletons"
          subtitle="Animated shimmer loading placeholders"
          leftIcon={<Feather name="box" size={18} color={colors.foreground} />}
          rightIcon={<Feather name="chevron-right" size={18} color={colors.muted} />}
          iconWrapper
          onPress={() => navigation.navigate('Skeletons')}
          divider
        />
        <ListTile
          title="Progress"
          subtitle="Linear progress bars and circular rings"
          leftIcon={<Feather name="activity" size={18} color={colors.foreground} />}
          rightIcon={<Feather name="chevron-right" size={18} color={colors.muted} />}
          iconWrapper
          onPress={() => navigation.navigate('Progress')}
          divider
        />
        <ListTile
          title="Segmented Control"
          subtitle="Animated sliding pill switcher"
          leftIcon={<Feather name="sliders" size={18} color={colors.foreground} />}
          rightIcon={<Feather name="chevron-right" size={18} color={colors.muted} />}
          iconWrapper
          onPress={() => navigation.navigate('SegmentedControl')}
          divider
        />
        <ListTile
          title="Search Bar"
          subtitle="Search input with clear, cancel, and loading"
          leftIcon={<Feather name="search" size={18} color={colors.foreground} />}
          rightIcon={<Feather name="chevron-right" size={18} color={colors.muted} />}
          iconWrapper
          onPress={() => navigation.navigate('SearchBar')}
          divider
        />
        <ListTile
          title="OTP Input"
          subtitle="Verification code and masked PIN boxes"
          leftIcon={<Feather name="key" size={18} color={colors.foreground} />}
          rightIcon={<Feather name="chevron-right" size={18} color={colors.muted} />}
          iconWrapper
          onPress={() => navigation.navigate('OtpInput')}
          divider
        />
        <ListTile
          title="Empty State"
          subtitle="Zero-data layouts with icons and actions"
          leftIcon={<Feather name="inbox" size={18} color={colors.foreground} />}
          rightIcon={<Feather name="chevron-right" size={18} color={colors.muted} />}
          iconWrapper
          onPress={() => navigation.navigate('EmptyState')}
        />

      </ListTileGroup>
    </Page>
  );
};

const styles = StyleSheet.create({
  content: {
    padding: spacing.s7,
  },
});
