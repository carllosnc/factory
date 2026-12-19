import React from 'react';
import { Pressable, Text } from 'react-native';
import * as RN from 'react-native';
import { render, fireEvent } from '@testing-library/react-native';
import { ThemeProvider, useTheme } from './ThemeContext';
import { uiColors } from './factory';

const ThemeConsumer = () => {
  const { theme, isDark, colors, setTheme, toggleTheme } = useTheme();
  return (
    <>
      <Text testID="theme-value">{theme}</Text>
      <Text testID="is-dark">{String(isDark)}</Text>
      <Text testID="bg-color">{colors.background}</Text>
      <Pressable testID="toggle-btn" onPress={toggleTheme} />
      <Pressable testID="set-dark-btn" onPress={() => setTheme('dark')} />
      <Pressable testID="set-light-btn" onPress={() => setTheme('light')} />
    </>
  );
};

describe('ThemeContext', () => {
  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('throws when useTheme is called outside ThemeProvider', () => {
    const spy = jest.spyOn(console, 'error').mockImplementation(() => {});
    expect(() => render(<ThemeConsumer />)).toThrow(
      'useTheme must be used within a ThemeProvider'
    );
    spy.mockRestore();
  });

  it('defaults to light theme and toggles between light and dark', () => {
    jest.spyOn(RN, 'useColorScheme').mockReturnValue('light');
    const { getByTestId } = render(
      <ThemeProvider>
        <ThemeConsumer />
      </ThemeProvider>
    );

    expect(getByTestId('theme-value').props.children).toBe('light');
    expect(getByTestId('is-dark').props.children).toBe('false');
    expect(getByTestId('bg-color').props.children).toBe(uiColors.theme.background);

    fireEvent.press(getByTestId('toggle-btn'));
    expect(getByTestId('theme-value').props.children).toBe('dark');
    expect(getByTestId('is-dark').props.children).toBe('true');
    expect(getByTestId('bg-color').props.children).toBe(uiColors.dark.background);

    fireEvent.press(getByTestId('toggle-btn'));
    expect(getByTestId('theme-value').props.children).toBe('light');
    expect(getByTestId('is-dark').props.children).toBe('false');
  });

  it('supports explicit setTheme and respects system dark scheme', () => {
    jest.spyOn(RN, 'useColorScheme').mockReturnValue('dark');
    const { getByTestId } = render(
      <ThemeProvider>
        <ThemeConsumer />
      </ThemeProvider>
    );

    expect(getByTestId('theme-value').props.children).toBe('dark');
    expect(getByTestId('is-dark').props.children).toBe('true');

    fireEvent.press(getByTestId('set-light-btn'));
    expect(getByTestId('theme-value').props.children).toBe('light');

    fireEvent.press(getByTestId('set-dark-btn'));
    expect(getByTestId('theme-value').props.children).toBe('dark');
  });
});
