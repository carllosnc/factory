import React from 'react';
import { Pressable, Text, View } from 'react-native';
import * as RN from 'react-native';
import { render, fireEvent } from '@testing-library/react-native';
import { ThemeProvider, useTheme } from './ThemeContext';
import { uiColors } from './factory';

const ThemeConsumer = () => {
  const { theme, isDark, colors, setTheme, toggleTheme } = useTheme();

  return (
    <View>
      <Text testID="theme-value">{theme}</Text>
      <Text testID="is-dark">{String(isDark)}</Text>
      <Text testID="bg-color">{colors.background}</Text>
      <Text testID="surface-color">{colors.surface}</Text>
      <Text testID="surface-subtle-color">{colors.surfaceSubtle}</Text>
      <Text testID="surface-elevated-color">{colors.surfaceElevated}</Text>
      <Text testID="surface-light-color">{colors.surfaceLight}</Text>
      <Text testID="muted-color">{colors.muted}</Text>
      <Text testID="primary-color">{colors.primary}</Text>
      <Text testID="primary-subtle-color">{colors.primarySubtle}</Text>
      <Text testID="on-primary-color">{colors.onPrimary}</Text>
      <Text testID="on-warning-color">{colors.onWarning}</Text>
      <Pressable testID="toggle-btn" onPress={toggleTheme} />
      <Pressable testID="set-dark-btn" onPress={() => setTheme('dark')} />
      <Pressable testID="set-light-btn" onPress={() => setTheme('light')} />
    </View>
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

  it('defaults to light theme and toggles between light and dark with semantic tokens', () => {
    jest.spyOn(RN, 'useColorScheme').mockReturnValue('light');
    const { getByTestId } = render(
      <ThemeProvider>
        <ThemeConsumer />
      </ThemeProvider>
    );

    expect(getByTestId('theme-value').props.children).toBe('light');
    expect(getByTestId('is-dark').props.children).toBe('false');
    expect(getByTestId('bg-color').props.children).toBe(uiColors.theme.background);
    expect(getByTestId('surface-color').props.children).toBe('#ffffff');
    expect(getByTestId('surface-subtle-color').props.children).toBe(uiColors.theme.surfaceSubtle);
    expect(getByTestId('surface-elevated-color').props.children).toBe('#ffffff');
    expect(getByTestId('surface-light-color').props.children).toBe('#ffffff');
    expect(getByTestId('muted-color').props.children).toBe(uiColors.theme.foregroundMuted);

    fireEvent.press(getByTestId('toggle-btn'));
    expect(getByTestId('theme-value').props.children).toBe('dark');
    expect(getByTestId('is-dark').props.children).toBe('true');
    expect(getByTestId('bg-color').props.children).toBe(uiColors.dark.background);
    expect(getByTestId('surface-color').props.children).toBe(uiColors.dark.surface);
    expect(getByTestId('surface-subtle-color').props.children).toBe(uiColors.dark.surfaceSubtle);
    expect(getByTestId('surface-elevated-color').props.children).toBe(uiColors.dark.surfaceElevated);
    expect(getByTestId('surface-light-color').props.children).toBe(uiColors.dark.surfaceElevated);
    expect(getByTestId('on-warning-color').props.children).toBe('#0f172a');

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

  it('supports initial and controlled theme prop', () => {
    jest.spyOn(RN, 'useColorScheme').mockReturnValue('light');
    const { getByTestId, rerender } = render(
      <ThemeProvider theme="dark">
        <ThemeConsumer />
      </ThemeProvider>
    );

    expect(getByTestId('theme-value').props.children).toBe('dark');
    expect(getByTestId('is-dark').props.children).toBe('true');

    rerender(
      <ThemeProvider theme="light">
        <ThemeConsumer />
      </ThemeProvider>
    );

    expect(getByTestId('theme-value').props.children).toBe('light');
    expect(getByTestId('is-dark').props.children).toBe('false');
  });

  it('merges custom light and dark overrides while preserving default tokens', () => {
    const overrides = {
      light: {
        primary: '#7c3aed',
        primarySubtle: 'rgba(124, 58, 237, 0.1)',
        surface: '#fffdf7',
      },
      dark: {
        primary: '#a78bfa',
        primarySubtle: 'rgba(167, 139, 250, 0.2)',
        background: '#09090b',
      },
    };

    const { getByTestId } = render(
      <ThemeProvider theme="light" overrides={overrides}>
        <ThemeConsumer />
      </ThemeProvider>
    );

    expect(getByTestId('primary-color').props.children).toBe('#7c3aed');
    expect(getByTestId('primary-subtle-color').props.children).toBe('rgba(124, 58, 237, 0.1)');
    expect(getByTestId('surface-color').props.children).toBe('#fffdf7');
    expect(getByTestId('bg-color').props.children).toBe(uiColors.theme.background);
    expect(getByTestId('on-primary-color').props.children).toBe('#ffffff');

    fireEvent.press(getByTestId('toggle-btn'));

    expect(getByTestId('primary-color').props.children).toBe('#a78bfa');
    expect(getByTestId('primary-subtle-color').props.children).toBe('rgba(167, 139, 250, 0.2)');
    expect(getByTestId('bg-color').props.children).toBe('#09090b');
    expect(getByTestId('surface-color').props.children).toBe(uiColors.dark.surface);
    expect(getByTestId('surface-elevated-color').props.children).toBe(uiColors.dark.surfaceElevated);
  });
});
