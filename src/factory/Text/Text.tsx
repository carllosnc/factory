import React from 'react';
import { Text as RNText, TextProps as RNTextProps, TextStyle, StyleProp, ColorValue, StyleSheet } from 'react-native';
import { useTheme } from '../ThemeContext';
import { typography, TypographyScale } from '../factory';

export type TextVariant = 'h1' | 'h2' | 'h3' | 'body' | 'caption' | 'label';
export type TextWeight = 'thin' | 'light' | 'regular' | 'medium' | 'semibold' | 'bold' | 'black';

export interface TextProps extends RNTextProps {
  variant?: TextVariant;
  size?: TypographyScale;
  weight?: TextWeight;
  color?: ColorValue;
  muted?: boolean;
  truncate?: boolean | number;
  style?: StyleProp<TextStyle>;
}

const getFontWeight = (weight: TextWeight): TextStyle['fontWeight'] => {
  switch (weight) {
    case 'thin': return '100';
    case 'light': return '300';
    case 'regular': return '400';
    case 'medium': return '500';
    case 'semibold': return '600';
    case 'bold': return '700';
    case 'black': return '900';
    default: return '400';
  }
};

const variantStyles: Record<TextVariant, TextStyle> = {
  h1: { fontSize: typography.xl2, lineHeight: 30, fontWeight: '700', letterSpacing: -0.4 },
  h2: { fontSize: 16, lineHeight: 22, fontWeight: '600', letterSpacing: -0.2 },
  h3: { fontSize: typography.base, lineHeight: 20, fontWeight: '600', letterSpacing: -0.1 },
  body: { fontSize: typography.base, lineHeight: 22, fontWeight: '400' },
  caption: { fontSize: typography.sm, lineHeight: 18, fontWeight: '400' },
  label: { fontSize: typography.xs, lineHeight: 16, fontWeight: '500', letterSpacing: 0.2 },
};

export const Text = ({
  variant = 'body',
  size,
  weight,
  color,
  muted,
  truncate,
  style,
  children,
  ...props
}: TextProps) => {
  const { colors } = useTheme();
  const numberOfLines = typeof truncate === 'number' ? truncate : truncate ? 1 : undefined;

  const baseVariantStyle = variantStyles[variant];
  const flattenedStyle = style ? StyleSheet.flatten(style) : undefined;
  const overrideFontSize = flattenedStyle?.fontSize;
  const overrideLineHeight = flattenedStyle?.lineHeight;

  const resolvedFontSize = size
    ? typography[size]
    : (overrideFontSize ?? baseVariantStyle.fontSize);

  const resolvedLineHeight =
    overrideLineHeight !== undefined
      ? overrideLineHeight
      : size
        ? Math.round(typography[size] * 1.35)
        : overrideFontSize !== undefined
          ? Math.round(overrideFontSize * 1.35)
          : baseVariantStyle.lineHeight;

  const finalStyle: TextStyle = {
    color: muted ? colors.foregroundMuted : (color || colors.foreground),
    fontSize: resolvedFontSize,
    lineHeight: resolvedLineHeight,
    letterSpacing: size ? undefined : baseVariantStyle.letterSpacing,
    fontWeight: weight ? getFontWeight(weight) : baseVariantStyle.fontWeight,
  };

  return (
    <RNText
      style={[finalStyle, style]}
      numberOfLines={numberOfLines}
      ellipsizeMode={truncate ? 'tail' : undefined}
      {...props}
    >
      {children}
    </RNText>
  );
};

