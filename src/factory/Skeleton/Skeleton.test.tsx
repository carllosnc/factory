import React from 'react';
import { render } from '../../test-utils';
import { Skeleton, SkeletonText } from './Skeleton';

describe('Skeleton', () => {
  it('renders rect, circle, and text variants with progressbar accessibility', () => {
    const { getByTestId } = render(
      <>
        <Skeleton variant="rect" width={200} height={80} testID="skel-rect" />
        <Skeleton variant="circle" size={48} testID="skel-circle" />
        <Skeleton variant="text" testID="skel-text" />
      </>
    );

    const rect = getByTestId('skel-rect');
    const circle = getByTestId('skel-circle');
    const text = getByTestId('skel-text');

    expect(rect.props.accessibilityRole).toBe('progressbar');
    expect(rect.props.accessibilityState).toMatchObject({ busy: true });
    expect(circle).toBeTruthy();
    expect(text).toBeTruthy();
  });

  it('supports static (non-animated) mode', () => {
    const { getByTestId } = render(
      <Skeleton animated={false} width={120} height={24} testID="skel-static" />
    );
    expect(getByTestId('skel-static')).toBeTruthy();
  });

  it('renders SkeletonText with requested number of lines', () => {
    const { getByTestId, queryByTestId } = render(
      <SkeletonText lines={4} lastLineWidth="50%" testID="bio-skeleton" />
    );

    expect(getByTestId('bio-skeleton-line-0')).toBeTruthy();
    expect(getByTestId('bio-skeleton-line-1')).toBeTruthy();
    expect(getByTestId('bio-skeleton-line-2')).toBeTruthy();
    expect(getByTestId('bio-skeleton-line-3')).toBeTruthy();
    expect(queryByTestId('bio-skeleton-line-4')).toBeNull();
  });
});
