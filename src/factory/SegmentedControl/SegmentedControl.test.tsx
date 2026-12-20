import React from 'react';
import * as Haptics from 'expo-haptics';
import { render, fireEvent } from '../../test-utils';
import { SegmentedControl } from './SegmentedControl';

describe('SegmentedControl', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('renders string options with tab accessibility roles and selected state', () => {
    const { getAllByRole, getByText } = render(
      <SegmentedControl
        options={['Daily', 'Weekly', 'Monthly']}
        value="Weekly"
        onChange={() => {}}
      />
    );

    expect(getByText('Daily')).toBeTruthy();
    expect(getByText('Weekly')).toBeTruthy();
    expect(getByText('Monthly')).toBeTruthy();

    const tabs = getAllByRole('tab');
    expect(tabs).toHaveLength(3);
    expect(tabs[0].props.accessibilityState).toMatchObject({ selected: false });
    expect(tabs[1].props.accessibilityState).toMatchObject({ selected: true });
    expect(tabs[2].props.accessibilityState).toMatchObject({ selected: false });
  });

  it('calls onChange and triggers haptics when selecting another segment', () => {
    const onChange = jest.fn();
    const { getByText } = render(
      <SegmentedControl
        options={[
          { label: 'List', value: 'list' },
          { label: 'Grid', value: 'grid' },
        ]}
        value="list"
        onChange={onChange}
      />
    );

    fireEvent.press(getByText('Grid'));
    expect(onChange).toHaveBeenCalledWith('grid', 1);
    expect(Haptics.impactAsync).toHaveBeenCalledTimes(1);
  });

  it('supports radio accessibility role and blocks interaction when disabled', () => {
    const onChange = jest.fn();
    const { getAllByRole } = render(
      <SegmentedControl
        role="radio"
        options={[
          { label: 'Light', value: 'light' },
          { label: 'Dark', value: 'dark', disabled: true },
        ]}
        value="light"
        onChange={onChange}
      />
    );

    const radios = getAllByRole('radio');
    expect(radios[0].props.accessibilityState).toMatchObject({ checked: true });
    expect(radios[1].props.accessibilityState).toMatchObject({
      checked: false,
      disabled: true,
    });

    fireEvent.press(radios[1]);
    expect(onChange).not.toHaveBeenCalled();
  });

  it('disables all segments and shows error message when provided', () => {
    const onChange = jest.fn();
    const { getByText } = render(
      <SegmentedControl
        options={['One', 'Two']}
        value="One"
        onChange={onChange}
        disabled
        error="Selection locked"
      />
    );

    fireEvent.press(getByText('Two'));
    expect(onChange).not.toHaveBeenCalled();
    expect(getByText('Selection locked')).toBeTruthy();
  });

  it('uses concentric thumb radius and flat elevation when disabled', () => {
    const { getByTestId } = render(
      <SegmentedControl
        options={['Active', 'Archived']}
        value="Active"
        onChange={() => {}}
        disabled
        testID="disabled-seg"
      />
    );

    const track = getByTestId('disabled-seg');
    fireEvent(track, 'layout', { nativeEvent: { layout: { width: 310 } } });

    const thumb = getByTestId('disabled-seg-thumb');
    const flatStyles = Array.isArray(thumb.props.style)
      ? Object.assign({}, ...thumb.props.style.filter(Boolean))
      : thumb.props.style;

    expect(flatStyles.borderRadius).toBe(7);
    expect(flatStyles.elevation).toBe(0);
    expect(flatStyles.shadowOpacity).toBe(0);
  });

  it('renders cleanly under reduced motion', () => {
    const reanimated = require('react-native-reanimated');
    reanimated.useReducedMotion.mockReturnValue(true);

    const onChange = jest.fn();
    const { getByTestId, getByText } = render(
      <SegmentedControl
        options={['Daily', 'Weekly', 'Monthly']}
        value="Weekly"
        onChange={onChange}
        testID="rm-seg"
      />
    );

    fireEvent(getByTestId('rm-seg'), 'layout', {
      nativeEvent: { layout: { width: 310 } },
    });
    fireEvent.press(getByText('Monthly'));

    expect(onChange).toHaveBeenCalledWith('Monthly', 2);
    reanimated.useReducedMotion.mockReturnValue(false);
  });
});
