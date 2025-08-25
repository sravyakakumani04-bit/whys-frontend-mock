import React from 'react';
import { Pressable, StyleSheet, ViewStyle, TextStyle } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { ThemedText } from './ThemedText';
import { colors, spacing } from '../theme';

type Props = {
  title: string;
  onPress?: () => void;
  style?: ViewStyle;
  textStyle?: TextStyle;
  // choose which gradient to use
  tone?: 'A' | 'B';
};

export const GradientButton: React.FC<Props> = ({ title, onPress, style, textStyle, tone = 'A' }) => {
  const start = tone === 'A' ? colors.gradientA_start : colors.gradientB_start;
  const end   = tone === 'A' ? colors.gradientA_end   : colors.gradientB_end;

  return (
    <Pressable onPress={onPress} style={({ pressed }) => [{ opacity: pressed ? 0.9 : 1 }, style]}>
      <LinearGradient
        colors={[start, end]}
        start={{ x: 0, y: 0.5 }}
        end={{ x: 1, y: 0.5 }}
        style={styles.gradient}
      >
        <ThemedText variant="button" style={[styles.label, textStyle]}>
          {title}
        </ThemedText>
      </LinearGradient>
    </Pressable>
  );
};

const styles = StyleSheet.create({
  gradient: {
    borderRadius: 9999,
    paddingVertical: spacing.lg,
    paddingHorizontal: spacing['2xl'],
    alignItems: 'center',
    justifyContent: 'center',
  },
  label: {
    color: '#fff',
  },
});
