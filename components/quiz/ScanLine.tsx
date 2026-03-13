import React, { useEffect } from 'react';
import { StyleSheet } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withRepeat,
  withTiming,
  Easing,
} from 'react-native-reanimated';

interface ScanLineProps {
  color?: string;
  height?: number;
}

export function ScanLine({ color = '#14b8a6', height = 800 }: ScanLineProps) {
  const translateY = useSharedValue(-4);

  useEffect(() => {
    translateY.value = withRepeat(
      withTiming(height + 4, { duration: 4000, easing: Easing.linear }),
      -1,
      false
    );
  }, [height]);

  const animStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: translateY.value }],
  }));

  return (
    <Animated.View
      pointerEvents="none"
      style={[styles.line, { backgroundColor: color }, animStyle]}
    />
  );
}

const styles = StyleSheet.create({
  line: {
    position: 'absolute',
    left: 0,
    right: 0,
    height: 3,
    opacity: 0.07,
    zIndex: 99,
  },
});
