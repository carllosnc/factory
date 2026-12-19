import React from 'react';
import { View, StyleSheet } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import {
  Page,
  Header,
  Avatar,
  AvatarGroup,
  Text,
  spacing,
} from '../factory';

export const AvatarScreen = () => {
  const navigation = useNavigation();

  return (
    <Page
      scrollable
      contentContainerStyle={styles.content}
      header={<Header title="Avatar" onBackPress={() => navigation.goBack()} />}
    >
      <Text variant="h2" style={styles.sectionTitle}>
        Sizes
      </Text>
      <View style={styles.row}>
        <Avatar name="Ada Lovelace" size="sm" />
        <Avatar name="Ada Lovelace" size="md" />
        <Avatar name="Ada Lovelace" size="lg" />
        <Avatar name="Ada Lovelace" size="xl" />
      </View>

      <Text variant="h2" style={styles.sectionTitle}>
        Status Indicators
      </Text>
      <View style={styles.row}>
        <Avatar name="Online User" status="online" size="lg" />
        <Avatar name="Away User" status="away" size="lg" />
        <Avatar name="Busy User" status="busy" size="lg" />
        <Avatar name="Offline User" status="offline" size="lg" />
      </View>

      <Text variant="h2" style={styles.sectionTitle}>
        Fallbacks
      </Text>
      <View style={styles.row}>
        <Avatar name="Grace Hopper" size="lg" />
        <Avatar initials="FC" size="lg" />
        <Avatar size="lg" />
      </View>

      <Text variant="h2" style={styles.sectionTitle}>
        Avatar Group
      </Text>
      <View style={styles.stack}>
        <AvatarGroup max={4} size="md">
          <Avatar name="Alice Smith" status="online" />
          <Avatar name="Bob Jones" />
          <Avatar name="Carol Lee" />
          <Avatar name="David Kim" />
          <Avatar name="Eve Park" />
          <Avatar name="Frank Wu" />
        </AvatarGroup>

        <AvatarGroup
          max={3}
          size="lg"
          avatars={[
            { name: 'Liam Chen' },
            { name: 'Mia Patel' },
            { name: 'Noah Diaz' },
            { name: 'Olivia Ray' },
            { name: 'Sam Cruz' },
          ]}
        />
      </View>
    </Page>
  );
};

const styles = StyleSheet.create({
  content: {
    padding: spacing.s7,
    paddingBottom: spacing.s12,
  },
  sectionTitle: {
    marginTop: spacing.s6,
    marginBottom: spacing.s5,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: spacing.s6,
    marginBottom: spacing.s6,
  },
  stack: {
    gap: spacing.s7,
  },
});
