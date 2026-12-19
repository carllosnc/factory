import React, { useState } from 'react';
import { StyleSheet } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { Feather } from '@expo/vector-icons';
import {
  Page,
  Header,
  Select,
  SelectOption,
  Text,
  spacing,
  useTheme,
} from '../factory';

const ROLE_OPTIONS: SelectOption[] = [
  { label: 'UI Engineer', value: 'ui', subtitle: 'Design systems & animations' },
  { label: 'Product Designer', value: 'design', subtitle: 'Tokens & layouts' },
  { label: 'Mobile Architect', value: 'arch', subtitle: 'Performance & tooling' },
  { label: 'QA Specialist', value: 'qa', subtitle: 'Automated testing' },
];

const PLATFORM_OPTIONS: SelectOption[] = [
  { label: 'iOS', value: 'ios', subtitle: 'Swift & Core Animation' },
  { label: 'Android', value: 'android', subtitle: 'Kotlin & Jetpack' },
  { label: 'Web', value: 'web', subtitle: 'React DOM & CSS' },
  { label: 'tvOS (Coming Soon)', value: 'tvos', disabled: true },
];

export const SelectScreen = () => {
  const navigation = useNavigation();
  const { colors } = useTheme();
  const [role, setRole] = useState<string | undefined>('ui');
  const [platforms, setPlatforms] = useState<string[]>(['ios', 'android']);
  const [country, setCountry] = useState<string | undefined>(undefined);

  const countryOptions: SelectOption[] = [
    { label: 'Poland', value: 'pl', icon: <Feather name="globe" size={16} color={colors.muted} /> },
    { label: 'United States', value: 'us', icon: <Feather name="globe" size={16} color={colors.muted} /> },
    { label: 'Japan', value: 'jp', icon: <Feather name="globe" size={16} color={colors.muted} /> },
    { label: 'Brazil', value: 'br', icon: <Feather name="globe" size={16} color={colors.muted} /> },
    { label: 'Germany', value: 'de', icon: <Feather name="globe" size={16} color={colors.muted} /> },
  ];

  return (
    <Page
      scrollable
      contentContainerStyle={styles.content}
      header={<Header title="Select" onBackPress={() => navigation.goBack()} />}
    >
      <Text variant="h2" style={styles.sectionTitle}>
        Single Choice
      </Text>
      <Select
        label="Role"
        placeholder="Choose a role"
        options={ROLE_OPTIONS}
        value={role}
        onChange={setRole}
      />

      <Text variant="h2" style={styles.sectionTitle}>
        Multi Choice
      </Text>
      <Select
        multiple
        label="Target Platforms"
        placeholder="Select platforms"
        options={PLATFORM_OPTIONS}
        value={platforms}
        onChange={setPlatforms}
      />

      <Text variant="h2" style={styles.sectionTitle}>
        Searchable & Validation
      </Text>
      <Select
        label="Region"
        placeholder="Search regions..."
        options={countryOptions}
        value={country}
        onChange={setCountry}
        searchable
        error={!country ? 'Please pick a region' : undefined}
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
});
