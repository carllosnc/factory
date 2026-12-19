import React, { useState } from 'react';
import { View, StyleSheet } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { Feather } from '@expo/vector-icons';
import {
  Page,
  Header,
  Chip,
  Button,
  Text,
  spacing,
} from '../factory';

const FILTERS = ['All', 'Design', 'Components', 'Animations', 'Accessibility'];
const INITIAL_TAGS = ['React Native', 'Skia', 'Reanimated', 'TypeScript'];

export const ChipScreen = () => {
  const navigation = useNavigation();
  const [selectedFilters, setSelectedFilters] = useState<string[]>(['Design']);
  const [tags, setTags] = useState<string[]>(INITIAL_TAGS);

  const toggleFilter = (item: string) => {
    setSelectedFilters((prev) =>
      prev.includes(item) ? prev.filter((x) => x !== item) : [...prev, item]
    );
  };

  const removeTag = (tag: string) => {
    setTags((prev) => prev.filter((x) => x !== tag));
  };

  return (
    <Page
      scrollable
      contentContainerStyle={styles.content}
      header={<Header title="Chip" onBackPress={() => navigation.goBack()} />}
    >
      <Text variant="h2" style={styles.sectionTitle}>
        Selectable Filters
      </Text>
      <View style={styles.row}>
        {FILTERS.map((filter) => (
          <Chip
            key={filter}
            label={filter}
            selected={selectedFilters.includes(filter)}
            onPress={() => toggleFilter(filter)}
          />
        ))}
      </View>

      <Text variant="h2" style={styles.sectionTitle}>
        Removable Tags
      </Text>
      <View style={styles.row}>
        {tags.map((tag) => (
          <Chip
            key={tag}
            label={tag}
            leftIcon={<Feather name="tag" />}
            onRemove={() => removeTag(tag)}
          />
        ))}
      </View>
      {tags.length < INITIAL_TAGS.length && (
        <Button
          title="Reset Tags"
          variant="outline"
          size="sm"
          onPress={() => setTags(INITIAL_TAGS)}
          style={{ alignSelf: 'flex-start', marginBottom: spacing.s6 }}
        />
      )}

      <Text variant="h2" style={styles.sectionTitle}>
        Sizes & Disabled
      </Text>
      <View style={styles.row}>
        <Chip label="Small" size="sm" selected onPress={() => {}} />
        <Chip label="Medium" size="md" leftIcon={<Feather name="star" />} onPress={() => {}} />
        <Chip label="Disabled" disabled onPress={() => {}} />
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
