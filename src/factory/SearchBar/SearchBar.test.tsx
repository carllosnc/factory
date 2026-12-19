import React from 'react';
import { render, fireEvent } from '../../test-utils';
import { SearchBar } from './SearchBar';

describe('SearchBar', () => {
  it('renders input with placeholder and accessibility label', () => {
    const { getByLabelText } = render(
      <SearchBar
        value=""
        onChangeText={() => {}}
        placeholder="Search components..."
      />
    );

    expect(getByLabelText('Search components...')).toBeTruthy();
  });

  it('shows clear button when non-empty and clears text on press', () => {
    const onChangeText = jest.fn();
    const onClear = jest.fn();
    const { getByLabelText, queryByLabelText, rerender } = render(
      <SearchBar value="" onChangeText={onChangeText} onClear={onClear} />
    );

    expect(queryByLabelText('Clear search')).toBeNull();

    rerender(
      <SearchBar value="Button" onChangeText={onChangeText} onClear={onClear} />
    );

    const clearBtn = getByLabelText('Clear search');
    fireEvent.press(clearBtn);
    expect(onChangeText).toHaveBeenCalledWith('');
    expect(onClear).toHaveBeenCalledTimes(1);
  });

  it('reveals cancel button on focus and triggers onCancel', () => {
    const onChangeText = jest.fn();
    const onCancel = jest.fn();
    const { getByTestId, queryByText, getByText } = render(
      <SearchBar
        value="Card"
        onChangeText={onChangeText}
        onCancel={onCancel}
        testID="demo-search"
      />
    );

    expect(queryByText('Cancel')).toBeNull();

    fireEvent(getByTestId('demo-search-input'), 'focus');
    const cancelBtn = getByText('Cancel');
    expect(cancelBtn).toBeTruthy();

    fireEvent.press(cancelBtn);
    expect(onChangeText).toHaveBeenCalledWith('');
    expect(onCancel).toHaveBeenCalledTimes(1);
  });

  it('renders loading indicator instead of clear button while loading', () => {
    const { getByTestId, queryByTestId } = render(
      <SearchBar
        value="Avatar"
        onChangeText={() => {}}
        loading
        testID="loading-search"
      />
    );

    expect(getByTestId('loading-search-loading')).toBeTruthy();
    expect(queryByTestId('loading-search-clear')).toBeNull();
  });

  it('respects disabled state and displays error caption', () => {
    const { getByTestId, getByText } = render(
      <SearchBar
        value="Blocked"
        onChangeText={() => {}}
        disabled
        error="Search unavailable"
        testID="disabled-search"
      />
    );

    expect(getByTestId('disabled-search-input').props.editable).toBe(false);
    expect(getByText('Search unavailable')).toBeTruthy();
  });
});
