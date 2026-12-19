import React from 'react';
import { render } from '../../test-utils';
import { Badge, BadgeVariant } from './Badge';

describe('Badge', () => {
  it('renders label across all semantic variants', () => {
    const variants: BadgeVariant[] = [
      'default',
      'primary',
      'success',
      'warning',
      'error',
      'outline',
    ];

    const { getByText } = render(
      <>
        {variants.map((variant) => (
          <Badge key={variant} variant={variant} label={variant.toUpperCase()} />
        ))}
      </>
    );

    variants.forEach((variant) => {
      expect(getByText(variant.toUpperCase())).toBeTruthy();
    });
  });

  it('renders children content when label is omitted', () => {
    const { getByText } = render(<Badge variant="primary">Beta</Badge>);
    expect(getByText('Beta')).toBeTruthy();
  });

  it('renders dot indicator with accessible label', () => {
    const { getByTestId } = render(
      <Badge dot variant="success" testID="status-dot" accessibilityLabel="Online status" />
    );
    const dot = getByTestId('status-dot');
    expect(dot.props.accessibilityLabel).toBe('Online status');
  });

  it('renders numeric count and applies max overflow', () => {
    const { getByText, rerender } = render(<Badge count={12} variant="error" />);
    expect(getByText('12')).toBeTruthy();

    rerender(<Badge count={150} max={99} variant="error" />);
    expect(getByText('99+')).toBeTruthy();
  });

  it('hides zero count by default and shows when showZero is true', () => {
    const { queryByText, rerender } = render(<Badge count={0} />);
    expect(queryByText('0')).toBeNull();

    rerender(<Badge count={0} showZero />);
    expect(queryByText('0')).toBeTruthy();
  });
});
