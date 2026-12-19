import React from 'react';
import { render, fireEvent } from '../../test-utils';
import { OtpInput } from './OtpInput';

describe('OtpInput', () => {
  it('renders configurable number of cells with accessibility labels', () => {
    const { getByLabelText, queryByLabelText } = render(
      <OtpInput length={4} testID="pin-input" />
    );

    expect(getByLabelText('Digit 1 of 4')).toBeTruthy();
    expect(getByLabelText('Digit 2 of 4')).toBeTruthy();
    expect(getByLabelText('Digit 3 of 4')).toBeTruthy();
    expect(getByLabelText('Digit 4 of 4')).toBeTruthy();
    expect(queryByLabelText('Digit 5 of 4')).toBeNull();
  });

  it('auto-advances through cells and fires onComplete when full', () => {
    const onChange = jest.fn();
    const onComplete = jest.fn();
    const { getByTestId } = render(
      <OtpInput
        length={4}
        onChange={onChange}
        onComplete={onComplete}
        testID="otp"
      />
    );

    fireEvent.changeText(getByTestId('otp-cell-0'), '1');
    fireEvent.changeText(getByTestId('otp-cell-1'), '2');
    fireEvent.changeText(getByTestId('otp-cell-2'), '3');
    fireEvent.changeText(getByTestId('otp-cell-3'), '4');

    expect(onChange).toHaveBeenLastCalledWith('1234');
    expect(onComplete).toHaveBeenCalledWith('1234');
  });

  it('supports pasting a full multi-digit code into the first cell', () => {
    const onChange = jest.fn();
    const onComplete = jest.fn();
    const { getByTestId } = render(
      <OtpInput
        length={6}
        onChange={onChange}
        onComplete={onComplete}
        testID="paste-otp"
      />
    );

    fireEvent.changeText(getByTestId('paste-otp-cell-0'), '482910');

    expect(onChange).toHaveBeenCalledWith('482910');
    expect(onComplete).toHaveBeenCalledWith('482910');
    expect(getByTestId('paste-otp-cell-5').props.value).toBe('0');
  });

  it('navigates back and clears previous cell on Backspace when current is empty', () => {
    const onChange = jest.fn();
    const { getByTestId } = render(
      <OtpInput
        length={4}
        defaultValue="12"
        onChange={onChange}
        testID="bs-otp"
      />
    );

    fireEvent(getByTestId('bs-otp-cell-2'), 'keyPress', {
      nativeEvent: { key: 'Backspace' },
    });

    expect(onChange).toHaveBeenCalledWith('1');
  });

  it('supports secure masking and renders error text', () => {
    const { getByTestId, getByText } = render(
      <OtpInput
        length={4}
        secure
        error="Invalid verification code"
        testID="secure-otp"
      />
    );

    expect(getByTestId('secure-otp-cell-0').props.secureTextEntry).toBe(true);
    expect(getByText('Invalid verification code')).toBeTruthy();
  });
});
