import React, { useState } from 'react';
import { View, StyleSheet } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { Feather } from '@expo/vector-icons';
import {
  Page,
  Header,
  SegmentedControl,
  Text,
  spacing,
} from '../factory';

export const SegmentedControlScreen = () => {
  const navigation = useNavigation();
  const [period, setPeriod] = useState('Weekly');
  const [layout, setLayout] = useState<'list' | 'grid' | 'board'>('grid');
  const [density, setDensity] = useState('Comfortable');

  return (
    <Page
      scrollable
      contentContainerStyle={styles.content}
      header={
        <Header
          title="Segmented Control"
          onBackPress={() => navigation.goBack()}
        />
      }
    >
      <Text variant="h2" style={styles.sectionTitle}>
        Default (3 Options)
      </Text>
      <View style={styles.stack}>
        <SegmentedControl
          options={['Daily', 'Weekly', 'Monthly']}
          value={period}
          onChange={(val) => setPeriod(val)}
        />
        <Text muted>Selected cadence: {period}</Text>
      </View>

      <Text variant="h2" style={styles.sectionTitle}>
        With Icons
      </Text>
      <View style={styles.stack}>
        <SegmentedControl
          options={[
            { label: 'List', value: 'list' as const, icon: <Feather name="list" /> },
            { label: 'Grid', value: 'grid' as const, icon: <Feather name="grid" /> },
            { label: 'Board', value: 'board' as const, icon: <Feather name="columns" /> },
          ]}
          value={layout}
          onChange={(val) => setLayout(val)}
        />
      </View>

      <Text variant="h2" style={styles.sectionTitle}>
        Small & Radio Semantics
      </Text>
      <View style={styles.stack}>
        <SegmentedControl
          size="sm"
          role="radio"
          options={['Compact', 'Comfortable', 'Spacious']}
          value={density}
          onChange={(val) => setDensity(val)}
        />
      </View>

      <Text variant="h2" style={styles.sectionTitle}>
        Disabled
      </Text>
      <SegmentedControl
        options={['Active', 'Archived']}
        value="Active"
        onChange={() => {}}
        disabled
      />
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
    gap: spacing.s4,
    marginBottom: spacing.s6,
  },
});
