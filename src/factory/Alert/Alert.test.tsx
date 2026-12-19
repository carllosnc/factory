import React from 'react';
import { render, fireEvent } from '../../test-utils';
import { Alert, AlertVariant } from './Alert';

describe('Alert', () => {
  it('renders with alert accessibilityRole across all variants', () => {
    const variants: AlertVariant[] = ['info', 'success', 'warning', 'error'];

    const { getAllByRole, getByText } = render(
      <>
        {variants.map((variant) => (
          <Alert
            key={variant}
            variant={variant}
            title={`${variant} title`}
            description={`${variant} details`}
          />
        ))}
      </>
    );

    expect(getAllByRole('alert')).toHaveLength(4);
    variants.forEach((variant) => {
      expect(getByText(`${variant} title`)).toBeTruthy();
      expect(getByText(`${variant} details`)).toBeTruthy();
    });
  });

  it('invokes action callback when structured action button is pressed', () => {
    const onRetry = jest.fn();
    const { getByText } = render(
      <Alert
        variant="error"
        title="Sync failed"
        description="Unable to reach server."
        action={{ label: 'Retry', onPress: onRetry }}
      />
    );

    fireEvent.press(getByText('Retry'));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });

  it('invokes onDismiss when dismiss button is pressed', () => {
    const onDismiss = jest.fn();
    const { getByLabelText } = render(
      <Alert
        variant="warning"
        title="Storage almost full"
        onDismiss={onDismiss}
      />
    );

    fireEvent.press(getByLabelText('Dismiss alert'));
    expect(onDismiss).toHaveBeenCalledTimes(1);
  });
});
