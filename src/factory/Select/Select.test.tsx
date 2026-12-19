import React from 'react';
import { render, fireEvent } from '../../test-utils';
import { Select, SelectOption } from './Select';

jest.mock('react-native-gesture-handler', () => ({
  GestureDetector: ({ children }: any) => children,
  GestureHandlerRootView: ({ children }: any) => children,
  Gesture: {
    Pan: () => ({
      onUpdate: () => ({ onEnd: () => ({}) }),
    }),
    Tap: () => ({
      onStart: () => ({}),
    }),
  },
}));

const OPTIONS: SelectOption[] = [
  { label: 'React Native', value: 'rn', subtitle: 'Cross-platform mobile' },
  { label: 'Expo', value: 'expo', subtitle: 'Managed workflow' },
  { label: 'Skia', value: 'skia', subtitle: '2D graphics engine' },
  { label: 'Disabled Option', value: 'disabled', disabled: true },
];

describe('Select', () => {
  it('renders label, placeholder, and error text', () => {
    const { getByText } = render(
      <Select
        label="Framework"
        placeholder="Choose framework"
        options={OPTIONS}
        onChange={() => {}}
        error="Selection required"
      />
    );

    expect(getByText('Framework')).toBeTruthy();
    expect(getByText('Choose framework')).toBeTruthy();
    expect(getByText('Selection required')).toBeTruthy();
  });

  it('opens sheet and selects a single option', () => {
    const onChange = jest.fn();
    const { getByTestId, getByText } = render(
      <Select
        label="Framework"
        options={OPTIONS}
        onChange={onChange}
        testID="fw-select"
      />
    );

    fireEvent.press(getByTestId('fw-select-trigger'));
    expect(getByText('Expo')).toBeTruthy();

    fireEvent.press(getByTestId('fw-select-option-expo'));
    expect(onChange).toHaveBeenCalledWith('expo');
  });

  it('supports multi-choice selection and toggling', () => {
    const onChange = jest.fn();
    const { getByTestId, getByText } = render(
      <Select
        multiple
        label="Stack"
        options={OPTIONS}
        value={['rn']}
        onChange={onChange}
        testID="stack-select"
      />
    );

    expect(getByText('React Native')).toBeTruthy();
    fireEvent.press(getByTestId('stack-select-trigger'));

    fireEvent.press(getByTestId('stack-select-option-skia'));
    expect(onChange).toHaveBeenCalledWith(['rn', 'skia']);

    fireEvent.press(getByTestId('stack-select-option-rn'));
    expect(onChange).toHaveBeenCalledWith([]);
  });

  it('filters options when searchable is enabled', () => {
    const { getByTestId, queryByText, getByText } = render(
      <Select
        label="Framework"
        options={OPTIONS}
        onChange={() => {}}
        searchable
        emptyText="Nothing matches"
        testID="search-select"
      />
    );

    fireEvent.press(getByTestId('search-select-trigger'));
    const searchInput = getByTestId('search-select-search');

    fireEvent.changeText(searchInput, 'skia');
    expect(getByText('Skia')).toBeTruthy();
    expect(queryByText('Expo')).toBeNull();

    fireEvent.changeText(searchInput, 'zzzz');
    expect(getByText('Nothing matches')).toBeTruthy();
  });

  it('does not select disabled options', () => {
    const onChange = jest.fn();
    const { getByTestId } = render(
      <Select options={OPTIONS} onChange={onChange} testID="disabled-opt-select" />
    );

    fireEvent.press(getByTestId('disabled-opt-select-trigger'));
    fireEvent.press(getByTestId('disabled-opt-select-option-disabled'));
    expect(onChange).not.toHaveBeenCalled();
  });
});
