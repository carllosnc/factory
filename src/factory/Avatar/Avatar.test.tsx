import React from 'react';
import { render, fireEvent } from '../../test-utils';
import { Avatar, AvatarGroup, getInitials } from './Avatar';

describe('Avatar', () => {
  it('computes initials from full name and single name', () => {
    expect(getInitials('Ada Lovelace')).toBe('AL');
    expect(getInitials('Grace Murray Hopper')).toBe('GH');
    expect(getInitials('Factory')).toBe('FA');
    expect(getInitials('')).toBe('');
  });

  it('renders initials fallback when no image source is provided', () => {
    const { getByText, getByRole } = render(<Avatar name="Ada Lovelace" />);
    expect(getByText('AL')).toBeTruthy();
    expect(getByRole('image').props.accessibilityLabel).toBe('Ada Lovelace');
  });

  it('falls back to initials when image fails to load', () => {
    const { getByTestId, getByText } = render(
      <Avatar name="Alan Turing" uri="https://invalid.example/avatar.png" testID="user-avatar" />
    );

    const image = getByTestId('user-avatar-image');
    fireEvent(image, 'error');

    expect(getByText('AT')).toBeTruthy();
  });

  it('renders status indicator and includes status in accessibilityLabel', () => {
    const { getByTestId, getByRole } = render(
      <Avatar name="Marie Curie" status="online" size="lg" testID="marie" />
    );

    expect(getByTestId('marie-status')).toBeTruthy();
    expect(getByRole('image').props.accessibilityLabel).toBe('Marie Curie, online');
  });

  it('renders AvatarGroup with overflow +N badge when exceeding max', () => {
    const { getByText, queryByText, getByTestId } = render(
      <AvatarGroup max={3} size="sm" testID="team-group">
        <Avatar name="Alice Smith" />
        <Avatar name="Bob Jones" />
        <Avatar name="Carol Lee" />
        <Avatar name="David Kim" />
        <Avatar name="Eve Park" />
      </AvatarGroup>
    );

    expect(getByText('AS')).toBeTruthy();
    expect(getByText('BJ')).toBeTruthy();
    expect(getByText('CL')).toBeTruthy();
    expect(queryByText('DK')).toBeNull();
    expect(getByTestId('team-group-overflow')).toBeTruthy();
    expect(getByText('+2')).toBeTruthy();
  });

  it('renders AvatarGroup from avatars prop without overflow when under max', () => {
    const { getByText, queryByTestId } = render(
      <AvatarGroup
        max={4}
        avatars={[{ name: 'Jane Doe' }, { name: 'John Roe' }]}
      />
    );

    expect(getByText('JD')).toBeTruthy();
    expect(getByText('JR')).toBeTruthy();
    expect(queryByTestId('avatar-group-overflow')).toBeNull();
  });
});
