import React, { useMemo, useState } from 'react';
import { View, StyleSheet } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import {
  Page,
  Header,
  SearchBar,
  ListTile,
  ListTileGroup,
  EmptyState,
  Text,
  spacing,
} from '../factory';

const COMPONENTS = [
  'Alert',
  'Avatar',
  'Badge',
  'Button',
  'Card',
  'Chip',
  'EmptyState',
  'OtpInput',
  'ProgressBar',
  'SearchBar',
  'SegmentedControl',
  'Select',
  'Skeleton',
];

export const SearchBarScreen = () => {
  const navigation = useNavigation();
  const [query, setQuery] = useState('');
  const [formQuery, setFormQuery] = useState('Factory');

  const results = useMemo(() => {
    const trimmed = query.trim().toLowerCase();
    if (!trimmed) return COMPONENTS.slice(0, 5);
    return COMPONENTS.filter((item) => item.toLowerCase().includes(trimmed));
  }, [query]);

  return (
    <Page
      scrollable
      contentContainerStyle={styles.content}
      header={
        <Header title="Search Bar" onBackPress={() => navigation.goBack()} />
      }
    >
      <Text variant="h2" style={styles.sectionTitle}>
        Interactive Pill Search
      </Text>
      <View style={styles.stack}>
        <SearchBar
          value={query}
          onChangeText={setQuery}
          placeholder="Search components..."
        />

        {results.length > 0 ? (
          <ListTileGroup>
            {results.map((item, idx) => (
              <ListTile
                key={item}
                title={item}
                divider={idx < results.length - 1}
              />
            ))}
          </ListTileGroup>
        ) : (
          <EmptyState
            size="compact"
            iconName="search"
            title="No matches found"
            description={`No components match "${query}".`}
            primaryAction={{
              label: 'Clear Search',
              onPress: () => setQuery(''),
            }}
          />
        )}
      </View>

      <Text variant="h2" style={styles.sectionTitle}>
        Form Rounded & Loading
      </Text>
      <View style={styles.stack}>
        <SearchBar
          variant="rounded"
          value={formQuery}
          onChangeText={setFormQuery}
          loading
          showCancel={false}
          placeholder="Searching..."
        />
        <SearchBar
          variant="rounded"
          value=""
          onChangeText={() => {}}
          disabled
          placeholder="Disabled search"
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
  stack: {
    gap: spacing.s6,
    marginBottom: spacing.s6,
  },
});
