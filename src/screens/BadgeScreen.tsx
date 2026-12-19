import React from 'react';
import { View, StyleSheet } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import {
  Page,
  Header,
  Badge,
  Text,
  spacing,
} from '../factory';

export const BadgeScreen = () => {
  const navigation = useNavigation();

  return (
    <Page
      scrollable
      contentContainerStyle={styles.content}
      header={<Header title="Badge" onBackPress={() => navigation.goBack()} />}
    >
      <Text variant="h2" style={styles.sectionTitle}>
        Semantic Variants
      </Text>
      <View style={styles.row}>
        <Badge label="Default" variant="default" />
        <Badge label="Primary" variant="primary" />
        <Badge label="Success" variant="success" />
        <Badge label="Warning" variant="warning" />
        <Badge label="Error" variant="error" />
        <Badge label="Outline" variant="outline" />
      </View>

      <Text variant="h2" style={styles.sectionTitle}>
        Small Size
      </Text>
      <View style={styles.row}>
        <Badge label="Beta" variant="primary" size="sm" />
        <Badge label="Live" variant="success" size="sm" />
        <Badge label="Review" variant="warning" size="sm" />
        <Badge label="Blocked" variant="error" size="sm" />
      </View>

      <Text variant="h2" style={styles.sectionTitle}>
        Dot Indicators
      </Text>
      <View style={styles.row}>
        <Badge dot variant="default" />
        <Badge dot variant="primary" />
        <Badge dot variant="success" />
        <Badge dot variant="warning" />
        <Badge dot variant="error" />
        <Badge dot variant="outline" />
      </View>

      <Text variant="h2" style={styles.sectionTitle}>
        Numeric Counts
      </Text>
      <View style={styles.row}>
        <Badge count={3} variant="primary" />
        <Badge count={24} variant="success" />
        <Badge count={99} variant="warning" />
        <Badge count={142} max={99} variant="error" />
        <Badge count={0} showZero variant="default" />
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
    gap: spacing.s5,
    marginBottom: spacing.s6,
  },
});
