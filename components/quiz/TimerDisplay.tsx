import React, { useEffect } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withRepeat,
  withSequence,
  withTiming,
  cancelAnimation,
} from 'react-native-reanimated';

import { Fonts, FontSize } from '@/constants/theme';

interface TimerDisplayProps {
  seconds: number;
  total: number;
  textColor?: string;
}

export function TimerDisplay({ seconds, total: _total, textColor }: TimerDisplayProps) {
  const isUrgent = seconds <= 10 && seconds > 0;
  const isWarning = seconds <= 30 && seconds > 10;

  const flickerOpacity = useSharedValue(1);

  useEffect(() => {
    if (isUrgent) {
      flickerOpacity.value = withRepeat(
        withSequence(
          withTiming(0.25, { duration: 120 }),
          withTiming(1.0, { duration: 120 })
        ),
        -1,
        false
      );
    } else {
      cancelAnimation(flickerOpacity);
      flickerOpacity.value = withTiming(1, { duration: 80 });
    }
  }, [isUrgent]);

  const animStyle = useAnimatedStyle(() => ({
    opacity: flickerOpacity.value,
  }));

  const mm = Math.floor(seconds / 60).toString().padStart(2, '0');
  const ss = (seconds % 60).toString().padStart(2, '0');

  const color = textColor
    ? textColor
    : isUrgent
    ? '#ef4444'
    : isWarning
    ? '#f59e0b'
    : '#22c55e';

  return (
    <View style={styles.container}>
      <Text style={[styles.label, { color: color }]}>TIME</Text>
      <Animated.Text style={[styles.digits, { color }, animStyle]}>
        {mm}:{ss}
      </Animated.Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
  },
  label: {
    fontFamily: Fonts.mono,
    fontSize: FontSize.xs,
    letterSpacing: 2,
    opacity: 0.7,
  },
  digits: {
    fontFamily: Fonts.monoBold,
    fontSize: FontSize.md,
    letterSpacing: 2,
    fontVariant: ['tabular-nums'],
  },
});
