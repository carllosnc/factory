import React, { useState } from 'react';
import { View, StyleSheet } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import {
  Page,
  Header,
  ProgressBar,
  CircularProgress,
  Button,
  Text,
  spacing,
} from '../factory';

export const ProgressBarScreen = () => {
  const navigation = useNavigation();
  const [progress, setProgress] = useState(64);

  const adjust = (delta: number) => {
    setProgress((prev) => Math.min(100, Math.max(0, prev + delta)));
  };

  return (
    <Page
      scrollable
      contentContainerStyle={styles.content}
      header={<Header title="Progress" onBackPress={() => navigation.goBack()} />}
    >
      <Text variant="h2" style={styles.sectionTitle}>
        Interactive Linear Progress
      </Text>
      <View style={styles.stack}>
        <ProgressBar value={progress} label="Upload Progress" showLabel size="md" />
        <View style={styles.row}>
          <Button title="-15%" variant="outline" size="sm" onPress={() => adjust(-15)} />
          <Button title="+15%" size="sm" onPress={() => adjust(15)} />
        </View>
      </View>

      <Text variant="h2" style={styles.sectionTitle}>
        Variants & Sizes
      </Text>
      <View style={styles.stack}>
        <ProgressBar value={85} variant="success" size="sm" label="Success (sm)" showLabel />
        <ProgressBar value={55} variant="warning" size="md" label="Warning (md)" showLabel />
        <ProgressBar value={30} variant="error" size="lg" label="Error (lg)" showLabel />
        <ProgressBar indeterminate label="Indeterminate Sync" />
      </View>

      <Text variant="h2" style={styles.sectionTitle}>
        Circular Progress
      </Text>
      <View style={styles.row}>
        <CircularProgress value={progress} size={64} showLabel />
        <CircularProgress value={88} size={64} variant="success" showLabel />
        <CircularProgress value={42} size={64} variant="warning" showLabel />
        <CircularProgress indeterminate size={56} variant="primary" />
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
  stack: {
    gap: spacing.s6,
    marginBottom: spacing.s6,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: spacing.s6,
  },
});
