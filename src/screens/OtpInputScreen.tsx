import React, { useState } from 'react';
import { View, StyleSheet } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import {
  Page,
  Header,
  OtpInput,
  Button,
  Text,
  spacing,
} from '../factory';

export const OtpInputScreen = () => {
  const navigation = useNavigation();
  const [code, setCode] = useState('');
  const [pin, setPin] = useState('12');
  const [statusMessage, setStatusMessage] = useState('');
  const [hasError, setHasError] = useState(false);

  return (
    <Page
      scrollable
      contentContainerStyle={styles.content}
      header={
        <Header title="OTP Input" onBackPress={() => navigation.goBack()} />
      }
    >
      <Text variant="h2" style={styles.sectionTitle}>
        6-Digit Verification Code
      </Text>
      <View style={styles.stack}>
        <OtpInput
          length={6}
          separator
          value={code}
          onChange={(next) => {
            setCode(next);
            setHasError(false);
          }}
          onComplete={(completed) => setStatusMessage(`Submitted code: ${completed}`)}
          error={hasError ? 'Invalid verification code' : false}
        />
        {statusMessage.length > 0 && (
          <Text muted style={{ textAlign: 'center' }}>
            {statusMessage}
          </Text>
        )}
        <View style={styles.row}>
          <Button
            title="Fill Demo"
            variant="outline"
            size="sm"
            onPress={() => {
              setCode('482910');
              setHasError(false);
            }}
          />
          <Button
            title="Trigger Error"
            variant="error"
            size="sm"
            onPress={() => setHasError(true)}
          />
          <Button
            title="Clear"
            variant="base"
            size="sm"
            onPress={() => {
              setCode('');
              setStatusMessage('');
              setHasError(false);
            }}
          />
        </View>
      </View>

      <Text variant="h2" style={styles.sectionTitle}>
        4-Digit Masked PIN
      </Text>
      <View style={styles.stack}>
        <OtpInput
          length={4}
          size="sm"
          secure
          value={pin}
          onChange={setPin}
        />
      </View>

      <Text variant="h2" style={styles.sectionTitle}>
        Disabled
      </Text>
      <OtpInput length={4} defaultValue="9042" disabled />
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
    marginBottom: spacing.s7,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'center',
    flexWrap: 'wrap',
    gap: spacing.s4,
  },
});
