import React, { useState } from 'react';
import { View, StyleSheet } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import {
  Page,
  Header,
  Alert,
  Button,
  Text,
  spacing,
} from '../factory';

export const AlertScreen = () => {
  const navigation = useNavigation();
  const [showDismissible, setShowDismissible] = useState(true);
  const [retryCount, setRetryCount] = useState(0);

  return (
    <Page
      scrollable
      contentContainerStyle={styles.content}
      header={<Header title="Alert" onBackPress={() => navigation.goBack()} />}
    >
      <Text variant="h2" style={styles.sectionTitle}>
        Semantic Variants
      </Text>

      <View style={styles.stack}>
        <Alert
          variant="info"
          title="System Update Available"
          description="Factory v1.0 introduces new semantic warning tokens and 8 core components."
        />
        <Alert
          variant="success"
          title="Build Succeeded"
          description="All 28 Jest test suites passed with zero TypeScript errors."
        />
        <Alert
          variant="warning"
          title="Approaching Storage Limit"
          description="You have used 85% of your workspace cache quota."
        />
        <Alert
          variant="error"
          title="Connection Lost"
          description={`Unable to reach sync endpoint.${retryCount > 0 ? ` Retried ${retryCount}x.` : ''}`}
          action={{
            label: 'Retry',
            onPress: () => setRetryCount((c) => c + 1),
          }}
        />
      </View>

      <Text variant="h2" style={styles.sectionTitle}>
        Dismissible Banner
      </Text>

      {showDismissible ? (
        <Alert
          variant="info"
          title="Pro Tip"
          description="Tap the dismiss icon on the right to close this banner."
          onDismiss={() => setShowDismissible(false)}
        />
      ) : (
        <Button
          title="Restore Banner"
          variant="outline"
          size="sm"
          onPress={() => setShowDismissible(true)}
          style={{ alignSelf: 'flex-start' }}
        />
      )}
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
  stack: {
    gap: spacing.s5,
    marginBottom: spacing.s6,
  },
});
