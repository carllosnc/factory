import React from 'react';
import { render } from '../../test-utils';
import { LoadingOverlay } from './LoadingOverlay';

describe('LoadingOverlay', () => {
  it('renders spinner and message when visible', () => {
    const { getByRole, getByText } = render(
      <LoadingOverlay visible={true} message="Loading data..." />
    );

    expect(getByRole('progressbar')).toBeTruthy();
    expect(getByText('Loading data...')).toBeTruthy();
  });

  it('renders spinner without message when message is omitted', () => {
    const { getByRole } = render(<LoadingOverlay visible={true} />);
    expect(getByRole('progressbar')).toBeTruthy();
  });

  it('hides content when visible is false', () => {
    const { queryByRole, queryByText } = render(
      <LoadingOverlay visible={false} message="Hidden" />
    );

    expect(queryByRole('progressbar')).toBeNull();
    expect(queryByText('Hidden')).toBeNull();
  });
});
