import React, { useCallback } from 'react';
import {
  StyleSheet,
  Text,
  TouchableOpacity,
  TouchableOpacityProps,
  ViewStyle,
  TextStyle,
} from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSequence,
  withTiming,
  Easing,
} from 'react-native-reanimated';

import { NeuralColors, Fonts, FontSize, Border, Spacing } from '@/constants/theme';

type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger';

interface GlitchButtonProps extends Omit<TouchableOpacityProps, 'style'> {
  label: string;
  variant?: ButtonVariant;
  size?: 'sm' | 'md' | 'lg';
  style?: ViewStyle;
  textStyle?: TextStyle;
  fullWidth?: boolean;
}

// Strict 7-color palette for button variants
// primary   = dark box bg + primary blue border + light text (main CTA)
// secondary = transparent + dark box border + dark text
// ghost     = transparent + medium gray border + medium gray text
// danger    = transparent + dark box border + dark text
const VARIANT_STYLES: Record<ButtonVariant, { border: string; text: string; bg: string }> = {
  primary:   { border: NeuralColors.bluePrimary,   text: NeuralColors.lightText,  bg: NeuralColors.darkBox       },
  secondary: { border: NeuralColors.darkBox,        text: NeuralColors.darkBox,    bg: 'transparent'              },
  ghost:     { border: NeuralColors.mediumBox,      text: NeuralColors.mediumBox,  bg: 'transparent'              },
  danger:    { border: NeuralColors.darkBox,         text: NeuralColors.darkBox,   bg: 'transparent'              },
};

const SIZE_HEIGHT: Record<string, number> = { sm: 44, md: 52, lg: 64 };
const SIZE_FONT:   Record<string, number> = { sm: FontSize.xs, md: FontSize.md, lg: FontSize.base };

export function GlitchButton({
  label,
  variant = 'primary',
  size = 'md',
  style,
  textStyle,
  fullWidth = false,
  onPress,
  ...rest
}: GlitchButtonProps) {
  const scale   = useSharedValue(1);
  const opacity = useSharedValue(1);
  const offsetX = useSharedValue(0);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }, { translateX: offsetX.value }],
    opacity: opacity.value,
  }));

  const handlePress = useCallback(
    (e: any) => {
      scale.value = withSequence(
        withTiming(0.97, { duration: 40, easing: Easing.out(Easing.quad) }),
        withTiming(1.0,  { duration: 80, easing: Easing.out(Easing.quad) }),
      );
      offsetX.value = withSequence(
        withTiming(-3, { duration: 30 }),
        withTiming(3,  { duration: 30 }),
        withTiming(-2, { duration: 25 }),
        withTiming(0,  { duration: 25 }),
      );
      opacity.value = withSequence(
        withTiming(0.65, { duration: 40 }),
        withTiming(1.0,  { duration: 80 }),
      );
      onPress?.(e);
    },
    [onPress, scale, opacity, offsetX],
  );

  const v = VARIANT_STYLES[variant];

  return (
    <Animated.View style={[animatedStyle, fullWidth && styles.fullWidth]}>
      <TouchableOpacity
        activeOpacity={0.85}
        onPress={handlePress}
        style={[
          styles.base,
          {
            borderColor:     v.border,
            backgroundColor: v.bg,
            height:          SIZE_HEIGHT[size],
            ...(fullWidth ? { width: '100%' } : {}),
          },
          style,
        ]}
        {...rest}>
        <Text style={[styles.label, { color: v.text, fontSize: SIZE_FONT[size] }, textStyle]}>
          {label}
        </Text>
      </TouchableOpacity>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  fullWidth: { width: '100%' },
  base: {
    borderWidth:       Border.normal,   // 2px
    borderRadius:      Border.radius,   // 0 — no curves
    paddingHorizontal: Spacing.md,
    alignItems:        'center',
    justifyContent:    'center',
  },
  label: {
    fontFamily:    Fonts.subheading,    // Orbitron_700Bold
    fontWeight:    '700',
    letterSpacing: 2,
    textTransform: 'uppercase',
  },
});
