import React from 'react';
import { Text, TextProps } from 'react-native';
import { colors, typography } from '../theme';

type Props = TextProps & {
  variant?: 'title' | 'subtitle' | 'body' | 'button';
};

export const ThemedText: React.FC<Props> = ({ variant = 'body', style, ...rest }) => {
  const base = {
    color: colors.textPrimary,
    fontFamily: typography.familyRegular,
    fontWeight: typography.weight.regular,
    fontSize: typography.size.md,
  };

  const variants = {
    title:   { fontSize: typography.size['3xl'], fontWeight: typography.weight.bold },
    subtitle:{ fontSize: typography.size.lg,     color: colors.textSecondary },
    body:    {},
    button:  { fontSize: typography.size.md, fontWeight: typography.weight.medium },
  };

  return <Text style={[base, variants[variant], style]} {...rest} />;
};
