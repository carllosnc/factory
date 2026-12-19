import React, { useState } from 'react';
import { View, StyleSheet } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { Feather } from '@expo/vector-icons';
import {
  Page,
  Header,
  Card,
  CardHeader,
  CardContent,
  CardFooter,
  Button,
  Badge,
  Text,
  spacing,
  useTheme,
} from '../factory';

export const CardScreen = () => {
  const navigation = useNavigation();
  const { colors } = useTheme();
  const [tapCount, setTapCount] = useState(0);

  return (
    <Page
      scrollable
      contentContainerStyle={styles.content}
      header={<Header title="Card" onBackPress={() => navigation.goBack()} />}
    >
      <Text variant="h2" style={styles.sectionTitle}>
        Variants
      </Text>

      <View style={styles.stack}>
        <Card variant="elevated">
          <CardHeader
            title="Elevated Card"
            subtitle="Default surface with subtle shadow"
            left={<Feather name="layers" size={20} color={colors.primary} />}
            right={<Badge label="New" variant="primary" size="sm" />}
          />
          <CardContent>
            <Text muted>
              Structured cards compose headers, body content, and footers while adapting cleanly to light and dark themes.
            </Text>
          </CardContent>
          <CardFooter divider>
            <Button title="Dismiss" variant="outline" size="sm" onPress={() => {}} />
            <Button title="Confirm" size="sm" onPress={() => {}} />
          </CardFooter>
        </Card>

        <Card variant="outlined">
          <CardHeader title="Outlined Card" subtitle="Crisp border with no elevation" />
          <CardContent>
            <Text muted>Ideal for dense settings panels and grouped summaries.</Text>
          </CardContent>
        </Card>

        <Card variant="filled" padded>
          <Text variant="h3">Filled Card</Text>
          <Text muted style={{ marginTop: spacing.s3 }}>
            Uses the theme surfaceVariant token for low-emphasis grouping.
          </Text>
        </Card>
      </View>

      <Text variant="h2" style={styles.sectionTitle}>
        Interactive Pressable
      </Text>

      <Card
        variant="elevated"
        onPress={() => setTapCount((c) => c + 1)}
        accessibilityLabel="Interactive card counter"
      >
        <CardHeader
          title="Tap this card"
          subtitle={`Pressed ${tapCount} ${tapCount === 1 ? 'time' : 'times'}`}
          right={<Feather name="chevron-right" size={18} color={colors.muted} />}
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
  stack: {
    gap: spacing.s6,
    marginBottom: spacing.s6,
  },
});
