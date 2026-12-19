import React from 'react';
import * as Haptics from 'expo-haptics';
import { render, fireEvent } from '../../test-utils';
import { Card, CardHeader, CardContent, CardFooter } from './Card';
import { Text } from '../Text/Text';

describe('Card', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('renders CardHeader, CardContent, and CardFooter', () => {
    const { getByText } = render(
      <Card>
        <CardHeader title="Project Update" subtitle="2 hours ago" />
        <CardContent>
          <Text>All Tier 1 components are on track.</Text>
        </CardContent>
        <CardFooter divider>
          <Text>Footer Action</Text>
        </CardFooter>
      </Card>
    );

    expect(getByText('Project Update')).toBeTruthy();
    expect(getByText('2 hours ago')).toBeTruthy();
    expect(getByText('All Tier 1 components are on track.')).toBeTruthy();
    expect(getByText('Footer Action')).toBeTruthy();
  });

  it('renders elevated, outlined, and filled variants', () => {
    const { getByTestId } = render(
      <>
        <Card variant="elevated" testID="card-elevated">
          <Text>Elevated</Text>
        </Card>
        <Card variant="outlined" testID="card-outlined">
          <Text>Outlined</Text>
        </Card>
        <Card variant="filled" testID="card-filled">
          <Text>Filled</Text>
        </Card>
      </>
    );

    expect(getByTestId('card-elevated')).toBeTruthy();
    expect(getByTestId('card-outlined')).toBeTruthy();
    expect(getByTestId('card-filled')).toBeTruthy();
  });

  it('handles onPress with button accessibility role and haptics', () => {
    const onPress = jest.fn();
    const { getByRole } = render(
      <Card onPress={onPress} accessibilityLabel="Open details">
        <CardContent>
          <Text>Tap me</Text>
        </CardContent>
      </Card>
    );

    const cardButton = getByRole('button');
    fireEvent.press(cardButton);

    expect(onPress).toHaveBeenCalledTimes(1);
    expect(Haptics.impactAsync).toHaveBeenCalledTimes(1);
  });

  it('does not trigger onPress or haptics when disabled', () => {
    const onPress = jest.fn();
    const { getByRole } = render(
      <Card onPress={onPress} disabled accessibilityLabel="Disabled card">
        <CardContent>
          <Text>Disabled</Text>
        </CardContent>
      </Card>
    );

    const cardButton = getByRole('button');
    expect(cardButton.props.accessibilityState).toMatchObject({ disabled: true });
    fireEvent.press(cardButton);

    expect(onPress).not.toHaveBeenCalled();
    expect(Haptics.impactAsync).not.toHaveBeenCalled();
  });

  it('skips haptics when haptic is false', () => {
    const onPress = jest.fn();
    const { getByRole } = render(
      <Card onPress={onPress} haptic={false} accessibilityLabel="Silent card">
        <Text>Silent</Text>
      </Card>
    );

    fireEvent.press(getByRole('button'));
    expect(onPress).toHaveBeenCalledTimes(1);
    expect(Haptics.impactAsync).not.toHaveBeenCalled();
  });
});
