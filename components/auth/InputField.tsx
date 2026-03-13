import React, { useState, useEffect, forwardRef } from 'react';
import {
  StyleSheet,
  Text,
  TextInput,
  TextInputProps,
  TouchableOpacity,
  View,
} from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSequence,
  withTiming,
} from 'react-native-reanimated';

import { IconSymbol } from '@/components/ui/icon-symbol';
import { ValidationError } from '@/components/auth/ValidationError';
import { Fonts, FontSize } from '@/constants/theme';

const C = {
  border:  '#e5e5e5',
  teal:    '#14b8a6',
  error:   '#ef4444',
  success: '#22c55e',
  text:    '#171717',
  muted:   '#737373',
  panel:   '#f5f5f5',
} as const;

interface InputFieldProps extends Omit<TextInputProps, 'style'> {
  label: string;
  error?: string;
  isValid?: boolean;
  showPasswordToggle?: boolean;
}

export const InputField = forwardRef<TextInput, InputFieldProps>(
  function InputField(
    { label, error, isValid, showPasswordToggle, secureTextEntry, ...rest },
    ref
  ) {
    const [isFocused, setIsFocused]   = useState(false);
    const [isSecure, setIsSecure]     = useState(secureTextEntry ?? false);
    const shakeX                       = useSharedValue(0);

    // Shake on every new error
    useEffect(() => {
      if (error) {
        shakeX.value = withSequence(
          withTiming(-5, { duration: 50 }),
          withTiming(5,  { duration: 50 }),
          withTiming(-4, { duration: 40 }),
          withTiming(4,  { duration: 40 }),
          withTiming(0,  { duration: 30 })
        );
      }
    }, [error]);

    const shakeStyle = useAnimatedStyle(() => ({
      transform: [{ translateX: shakeX.value }],
    }));

    const borderColor = error
      ? C.error
      : isValid
      ? C.success
      : isFocused
      ? C.teal
      : C.border;

    const borderWidth = error || isValid || isFocused ? 2 : 1;

    return (
      <Animated.View style={[styles.container, shakeStyle]}>
        <Text style={styles.label}>{label}</Text>
        <View style={[styles.inputWrapper, { borderColor, borderWidth }]}>
          <TextInput
            ref={ref}
            style={styles.input}
            placeholderTextColor={C.muted}
            secureTextEntry={isSecure}
            onFocus={() => setIsFocused(true)}
            onBlur={() => setIsFocused(false)}
            {...rest}
          />
          {showPasswordToggle && (
            <TouchableOpacity
              onPress={() => setIsSecure((prev) => !prev)}
              style={styles.iconBtn}
              hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
              <IconSymbol
                size={18}
                name={isSecure ? 'eye.fill' : 'eye.slash.fill'}
                color={C.muted}
              />
            </TouchableOpacity>
          )}
          {isValid && !showPasswordToggle && (
            <Text style={styles.checkmark}>✓</Text>
          )}
        </View>
        <ValidationError message={error} />
      </Animated.View>
    );
  }
);

const styles = StyleSheet.create({
  container: {
    marginBottom: 8,
  },
  label: {
    fontFamily:    Fonts.mono,
    fontSize:      12,
    color:         '#737373',
    letterSpacing: 1,
    marginBottom:  6,
    textTransform: 'uppercase',
  },
  inputWrapper: {
    flexDirection:   'row',
    alignItems:      'center',
    backgroundColor: '#f5f5f5',
  },
  input: {
    flex:            1,
    fontFamily:      Fonts.mono,
    fontSize:        FontSize.md,
    color:           '#171717',
    paddingHorizontal: 14,
    paddingVertical:   12,
    letterSpacing:   0.5,
  },
  iconBtn: {
    paddingHorizontal: 12,
    paddingVertical:   12,
  },
  checkmark: {
    color:        '#22c55e',
    fontFamily:   Fonts.monoBold,
    fontSize:     FontSize.base,
    fontWeight:   '700',
    paddingRight: 12,
  },
});
