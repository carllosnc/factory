import React, { useState } from 'react';
import { View, StyleSheet } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import {
  Page,
  Header,
  EmptyState,
  Card,
  Text,
  spacing,
} from '../factory';

export const EmptyStateScreen = () => {
  const navigation = useNavigation();
  const [actionLog, setActionLog] = useState('Tap any CTA to test actions.');

  return (
    <Page
      scrollable
      contentContainerStyle={styles.content}
      header={
        <Header title="Empty State" onBackPress={() => navigation.goBack()} />
      }
    >
      <Text muted style={{ marginBottom: spacing.s5 }}>
        {actionLog}
      </Text>

      <Text variant="h2" style={styles.sectionTitle}>
        Full Layout
      </Text>
      <Card variant="outlined" style={styles.card}>
        <EmptyState
          iconName="inbox"
          variant="primary"
          title="Your workspace is ready"
          description="Create your first project or import an existing template to get started."
          primaryAction={{
            label: 'New Project',
            onPress: () => setActionLog('Pressed: New Project'),
          }}
          secondaryAction={{
            label: 'Import',
            onPress: () => setActionLog('Pressed: Import'),
          }}
        />
      </Card>

      <Text variant="h2" style={styles.sectionTitle}>
        Compact Variant
      </Text>
      <Card variant="outlined" style={styles.card}>
        <EmptyState
          size="compact"
          iconName="search"
          title="No results found"
          description="Try adjusting your search terms or clearing active filters."
          primaryAction={{
            label: 'Reset Filters',
            onPress: () => setActionLog('Pressed: Reset Filters'),
          }}
        />
      </Card>

      <Text variant="h2" style={styles.sectionTitle}>
        Error Variant
      </Text>
      <Card variant="outlined" style={styles.card}>
        <EmptyState
          variant="error"
          iconName="wifi-off"
          title="Connection lost"
          description="We could not reach the server. Check your network and try again."
          primaryAction={{
            label: 'Retry',
            onPress: () => setActionLog('Pressed: Retry'),
          }}
        />
      </Card>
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
  card: {
    marginBottom: spacing.s6,
  },
});
