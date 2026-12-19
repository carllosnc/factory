import React from 'react';
import * as Haptics from 'expo-haptics';
import { Feather } from '@expo/vector-icons';
import { render, fireEvent } from '../../test-utils';
import { Chip } from './Chip';

describe('Chip', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('renders label and sets selected accessibilityState', () => {
    const { getByRole, getByText } = render(
      <Chip label="Design" selected={true} onPress={() => {}} />
    );

    expect(getByText('Design')).toBeTruthy();
    const chip = getByRole('button');
    expect(chip.props.accessibilityState).toMatchObject({
      selected: true,
      disabled: false,
    });
  });

  it('triggers onPress and haptics when tapped', () => {
    const onPress = jest.fn();
    const { getByRole } = render(<Chip label="React Native" onPress={onPress} />);

    fireEvent.press(getByRole('button'));
    expect(onPress).toHaveBeenCalledTimes(1);
    expect(Haptics.impactAsync).toHaveBeenCalledTimes(1);
  });

  it('triggers onRemove from the remove button', () => {
    const onRemove = jest.fn();
    const { getByLabelText } = render(
      <Chip
        label="Tag"
        leftIcon={<Feather name="tag" />}
        onRemove={onRemove}
      />
    );

    fireEvent.press(getByLabelText('Remove Tag'));
    expect(onRemove).toHaveBeenCalledTimes(1);
    expect(Haptics.impactAsync).toHaveBeenCalledTimes(1);
  });

  it('does not fire onPress or onRemove when disabled', () => {
    const onPress = jest.fn();
    const onRemove = jest.fn();
    const { getByTestId } = render(
      <Chip
        label="Locked"
        onPress={onPress}
        onRemove={onRemove}
        disabled
        testID="locked-chip"
      />
    );

    fireEvent.press(getByTestId('locked-chip'));
    fireEvent.press(getByTestId('locked-chip-remove'));

    expect(onPress).not.toHaveBeenCalled();
    expect(onRemove).not.toHaveBeenCalled();
    expect(Haptics.impactAsync).not.toHaveBeenCalled();
  });
});
