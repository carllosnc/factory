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
});
