import React from 'react';
import { render } from '../../test-utils';
import { ProgressBar, CircularProgress } from './ProgressBar';

describe('ProgressBar', () => {
  it('renders determinate progress with accessibilityValue and percentage label', () => {
    const { getByRole, getByText } = render(
      <ProgressBar value={65} label="Uploading" showLabel />
    );

    const bar = getByRole('progressbar');
    expect(bar.props.accessibilityValue).toEqual({ min: 0, max: 100, now: 65 });
    expect(getByText('Uploading')).toBeTruthy();
    expect(getByText('65%')).toBeTruthy();
  });

  it('clamps out-of-range values between 0 and 100', () => {
    const { getByRole, rerender } = render(<ProgressBar value={145} />);
    expect(getByRole('progressbar').props.accessibilityValue).toEqual({
      min: 0,
      max: 100,
      now: 100,
    });

    rerender(<ProgressBar value={-25} />);
    expect(getByRole('progressbar').props.accessibilityValue).toEqual({
      min: 0,
      max: 100,
      now: 0,
    });
  });

  it('omits accessibilityValue.now in indeterminate mode', () => {
    const { getByRole, queryByText } = render(
      <ProgressBar indeterminate value={50} showLabel />
    );

    const bar = getByRole('progressbar');
    expect(bar.props.accessibilityValue).toEqual({ min: 0, max: 100 });
    expect(queryByText('50%')).toBeNull();
  });
});

describe('CircularProgress', () => {
  it('renders determinate circular ring with accessibilityValue and center label', () => {
    const { getByRole, getByText } = render(
      <CircularProgress value={78} size={64} showLabel variant="success" />
    );

    const ring = getByRole('progressbar');
    expect(ring.props.accessibilityValue).toEqual({ min: 0, max: 100, now: 78 });
    expect(getByText('78%')).toBeTruthy();
  });

  it('renders indeterminate circular progress without now value', () => {
    const { getByRole } = render(
      <CircularProgress indeterminate variant="warning" />
    );

    const ring = getByRole('progressbar');
    expect(ring.props.accessibilityValue).toEqual({ min: 0, max: 100 });
  });
});
