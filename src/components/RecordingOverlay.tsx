

import React, { useEffect, useRef } from 'react';
import { View, Text, Pressable, StyleSheet, Animated } from 'react-native';
import { BlurView } from 'expo-blur';
import { s, vs } from '../theme/layout';
import { colors } from '../theme/colors';
import { Feather } from '@expo/vector-icons';

type Props = {
  visible: boolean;
  onCancel: () => void;
  onPauseToggle: () => void;
  isPaused: boolean;
  elapsedLabel: string; // "00:12"
  // ADDED: stop & save handler
  onStop: () => void;
};

export default function RecordingOverlay({
  visible,
  onCancel,
  onPauseToggle,
  isPaused,
  elapsedLabel,
  onStop, 
}: Props) {
  const scale = useRef(new Animated.Value(1)).current;
  const fade  = useRef(new Animated.Value(0.4)).current;

  useEffect(() => {
    if (!visible) return;
    const loop = Animated.loop(
      Animated.parallel([
        Animated.sequence([
          Animated.timing(scale, { toValue: 1.15, duration: 900, useNativeDriver: true }),
          Animated.timing(scale, { toValue: 1.0,  duration: 900, useNativeDriver: true }),
        ]),
        Animated.sequence([
          Animated.timing(fade, { toValue: 0.9, duration: 900, useNativeDriver: true }),
          Animated.timing(fade, { toValue: 0.4, duration: 900, useNativeDriver: true }),
        ]),
      ])
    );
    loop.start();
    return () => loop.stop();
  }, [visible, scale, fade]);

  if (!visible) return null;

  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="auto">
      {/* Blur the entire screen */}
      <BlurView intensity={40} tint="dark" style={StyleSheet.absoluteFill} />

      {/* Dim layer */}
      <View style={styles.dim} />

      {/* Center card */}
      <View style={styles.card}>
        <Animated.View style={[styles.micWrap, { transform: [{ scale }], opacity: fade }]}>
          <Feather name="mic" size={s(42)} color="#fff" />
        </Animated.View>

        <Text style={styles.timer}>{elapsedLabel}</Text>
        <Text style={styles.hint}>{isPaused ? 'Paused' : 'Recording…'}</Text>

        <View style={styles.row}>
          {/* Pause / Resume */}
          <Pressable onPress={onPauseToggle} style={[styles.btn, styles.btnPrimary]}>
            <Feather name={isPaused ? 'play' : 'pause'} size={s(18)} color="#fff" />
            <Text style={styles.btnText}>{isPaused ? 'Resume' : 'Pause'}</Text>
          </Pressable>

          {/* ADDED: Stop & Save */}
          <Pressable onPress={onStop} style={[styles.btn, styles.btnPrimary]}>
            <Feather name="square" size={s(18)} color="#fff" />
            <Text style={styles.btnText}>Stop</Text>
          </Pressable>

          {/* Cancel (discard) */}
          <Pressable onPress={onCancel} style={[styles.btn, styles.btnDanger]}>
            <Feather name="x" size={s(18)} color="#fff" />
            <Text style={styles.btnText}>Cancel</Text>
          </Pressable>
        </View>
      </View>
    </View>
  );
}

const R = 86;

// ⤵️ your original styles (unchanged)
const styles = StyleSheet.create({
  dim: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.35)',
  },
  card: {
    position: 'absolute',
    left: s(24),
    right: s(24),
    top: '26%',
    paddingVertical: vs(28),
    paddingHorizontal: s(20),
    borderRadius: 20,
    backgroundColor: colors.background,
    alignItems: 'center',
  },
  micWrap: {
    width: R, height: R, borderRadius: R / 2,
    alignItems: 'center', justifyContent: 'center',
    borderWidth: 2,
    borderColor: colors.gradientA_start,
    backgroundColor: 'rgba(255,255,255,0.06)',
    marginBottom: vs(14),
  },
  timer: {
    fontSize: 32,
    fontWeight: '700',
    color: '#fff',
    letterSpacing: 1,
  },
  hint: {
    marginTop: vs(4),
    color: colors.textSecondary,
    fontSize: 14,
    marginBottom: vs(18),
  },
  row: {
    flexDirection: 'row',
    gap: s(12),
  },
  btn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: s(8),
    paddingHorizontal: s(16),
    height: vs(44),
    borderRadius: 999,
  },
  btnPrimary: {
    backgroundColor: colors.gradientA_end,
  },
  btnDanger: {
    backgroundColor: '#EF4444',
  },
  btnText: { color: '#fff', fontWeight: '600', fontSize: 15 },
});
