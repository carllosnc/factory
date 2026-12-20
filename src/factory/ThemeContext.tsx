import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { useColorScheme } from 'react-native';
import { ThemeColors, uiColors } from './factory';

export type Theme = 'light' | 'dark';

export interface ThemeOverrides {
  light?: Partial<ThemeColors>;
  dark?: Partial<ThemeColors>;
}

export interface ThemeProviderProps {
  children: React.ReactNode;
  theme?: Theme;
  overrides?: ThemeOverrides;
}

export type { ThemeColors };

interface ThemeContextType {
  theme: Theme;
  isDark: boolean;
  colors: ThemeColors;
  setTheme: (theme: Theme) => void;
  toggleTheme: () => void;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

export const ThemeProvider: React.FC<ThemeProviderProps> = ({
  children,
  theme: themeProp,
  overrides,
}) => {
  const systemColorScheme = useColorScheme();
  const [theme, setTheme] = useState<Theme>(
    themeProp ?? ((systemColorScheme as Theme) || 'light')
  );

  useEffect(() => {
    if (themeProp !== undefined) {
      setTheme(themeProp);
    }
  }, [themeProp]);

  useEffect(() => {
    if (themeProp === undefined && systemColorScheme) {
      setTheme(systemColorScheme as Theme);
    }
  }, [systemColorScheme, themeProp]);

  const toggleTheme = useCallback(() => {
    setTheme((prev) => (prev === 'light' ? 'dark' : 'light'));
  }, []);

  const isDark = theme === 'dark';

  const colors = useMemo<ThemeColors>(() => {
    const base = isDark ? uiColors.dark : uiColors.theme;
    const modeOverrides = isDark ? overrides?.dark : overrides?.light;
    if (!modeOverrides) return base;
    return { ...base, ...modeOverrides };
  }, [isDark, overrides?.light, overrides?.dark]);

  const value = useMemo<ThemeContextType>(
    () => ({ theme, isDark, colors, setTheme, toggleTheme }),
    [theme, isDark, colors, toggleTheme]
  );

  return (
    <ThemeContext.Provider value={value}>
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = () => {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
};
