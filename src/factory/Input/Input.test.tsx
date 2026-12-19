import React from 'react';
import { render, fireEvent } from '../../test-utils';
import { Input } from './Input';

describe('Input', () => {
  it('renders correctly with label and forwards accessibilityLabel', () => {
    const { getByText, getByLabelText } = render(<Input label="Username" />);
    expect(getByText('Username')).toBeTruthy();
    expect(getByLabelText('Username')).toBeTruthy();
  });

  it('handles text change', () => {
    const onChangeTextMock = jest.fn();
    const { getByPlaceholderText } = render(
      <Input placeholder="Enter text" onChangeText={onChangeTextMock} />
    );

    fireEvent.changeText(getByPlaceholderText('Enter text'), 'Hello');
    expect(onChangeTextMock).toHaveBeenCalledWith('Hello');
  });

  it('renders error message with alert role', () => {
    const { getByText, getByRole } = render(<Input label="Email" error="Invalid email" />);
    expect(getByText('Invalid email')).toBeTruthy();
    expect(getByRole('alert')).toBeTruthy();
  });

  it('sets disabled accessibility state when editable is false', () => {
    const { getByLabelText } = render(<Input label="ReadOnly" editable={false} />);
    expect(getByLabelText('ReadOnly').props.accessibilityState).toMatchObject({ disabled: true });
  });
});
