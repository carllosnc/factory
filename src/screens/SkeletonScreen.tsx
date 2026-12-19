import React, { useState } from 'react';
import { View, StyleSheet } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import {
  Page,
  Header,
  Skeleton,
  SkeletonText,
  Card,
  CardContent,
  Button,
  Avatar,
  Text,
  spacing,
} from '../factory';

export const SkeletonScreen = () => {
  const navigation = useNavigation();
  const [loading, setLoading] = useState(true);

  return (
    <Page
      scrollable
      contentContainerStyle={styles.content}
      header={<Header title="Skeleton" onBackPress={() => navigation.goBack()} />}
    >
      <Text variant="h2" style={styles.sectionTitle}>
        Primitives
      </Text>
      <View style={styles.stack}>
        <View style={styles.row}>
          <Skeleton variant="circle" size={48} />
          <View style={{ flex: 1 }}>
            <SkeletonText lines={2} lastLineWidth="55%" />
          </View>
        </View>
        <Skeleton variant="rect" height={120} rounded="lg" />
      </View>

      <Text variant="h2" style={styles.sectionTitle}>
        Loading Toggle Preview
      </Text>
      <Button
        title={loading ? 'Show Loaded Content' : 'Show Skeleton'}
        variant="outline"
        size="sm"
        onPress={() => setLoading((v) => !v)}
        style={{ alignSelf: 'flex-start', marginBottom: spacing.s6 }}
      />

      <Card variant="outlined">
        <CardContent>
          {loading ? (
            <View style={styles.stack}>
              <View style={styles.row}>
                <Skeleton variant="circle" size={44} />
                <View style={{ flex: 1 }}>
                  <SkeletonText lines={2} lastLineWidth="45%" />
                </View>
              </View>
              <SkeletonText lines={3} lastLineWidth="70%" />
            </View>
          ) : (
            <View style={styles.stack}>
              <View style={styles.row}>
                <Avatar name="Factory Engineer" status="online" />
                <View style={{ flex: 1 }}>
                  <Text variant="h3">Factory Engineer</Text>
                  <Text variant="caption" muted>
                    Just now
                  </Text>
                </View>
              </View>
              <Text>
                Skeleton placeholders shimmer smoothly with Reanimated and adapt automatically to light and dark surfaces.
              </Text>
            </View>
          )}
        </CardContent>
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
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.s5,
  },
});
