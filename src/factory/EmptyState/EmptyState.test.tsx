import React from 'react';
import { View } from 'react-native';
import { render, fireEvent } from '../../test-utils';
import { EmptyState } from './EmptyState';

describe('EmptyState', () => {
  it('renders title, description, and icon badge', () => {
    const { getByText, getByTestId } = render(
      <EmptyState
        iconName="inbox"
        title="No messages yet"
        description="When someone reaches out, their message will appear here."
        testID="inbox-empty"
      />
    );

    expect(getByTestId('inbox-empty-icon')).toBeTruthy();
    expect(getByText('No messages yet')).toBeTruthy();
    expect(
      getByText('When someone reaches out, their message will appear here.')
    ).toBeTruthy();
  });

  it('invokes primary and secondary action callbacks', () => {
    const onCreate = jest.fn();
    const onLearnMore = jest.fn();
    const { getByText } = render(
      <EmptyState
        iconName="folder"
        title="No projects"
        primaryAction={{ label: 'Create Project', onPress: onCreate }}
        secondaryAction={{ label: 'Learn More', onPress: onLearnMore }}
      />
    );

    fireEvent.press(getByText('Create Project'));
    fireEvent.press(getByText('Learn More'));

    expect(onCreate).toHaveBeenCalledTimes(1);
    expect(onLearnMore).toHaveBeenCalledTimes(1);
  });

  it('supports custom illustration slot, compact size, and error variant', () => {
    const { getByTestId, getByText } = render(
      <EmptyState
        size="compact"
        variant="error"
        illustration={<View testID="custom-art" />}
        title="Failed to load"
        description="Please check your connection."
        testID="error-empty"
      />
    );

    expect(getByTestId('error-empty-illustration')).toBeTruthy();
    expect(getByTestId('custom-art')).toBeTruthy();
    expect(getByText('Failed to load')).toBeTruthy();
  });
});
