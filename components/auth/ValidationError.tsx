import React, { useEffect } from 'react';
import { StyleSheet, Text } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
} from 'react-native-reanimated';

import { Fonts } from '@/constants/theme';

interface ValidationErrorProps {
  message?: string;
}

export function ValidationError({ message }: ValidationErrorProps) {
  const opacity = useSharedValue(0);

  useEffect(() => {
    opacity.value = withTiming(message ? 1 : 0, { duration: 150 });
  }, [message]);

  const animStyle = useAnimatedStyle(() => ({ opacity: opacity.value }));

  if (!message) return null;

  return (
    <Animated.View style={animStyle}>
      <Text style={styles.error}>⚠ {message}</Text>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  error: {
    fontFamily: Fonts.mono,
    fontSize:   10,
    color:      '#ef4444',
    letterSpacing: 0.5,
    marginTop:  4,
  },
});
