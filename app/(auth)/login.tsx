import React, { useRef, useState, useCallback } from 'react';
import {
  Dimensions,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as Haptics from 'expo-haptics';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSequence,
  withTiming,
} from 'react-native-reanimated';

import { ScanLine } from '@/components/quiz/ScanLine';
import { StatusDot } from '@/components/quiz/StatusDot';
import { InputField } from '@/components/auth/InputField';
import { LoadingOverlay } from '@/components/auth/LoadingOverlay';
import { loginSchema, LoginFormData } from '@/validation/authSchemas';
import { useAuthStore } from '@/stores/authStore';
import { Fonts, FontSize, Spacing, Border } from '@/constants/theme';

const { height: SCREEN_H } = Dimensions.get('window');

const C = {
  bg:     '#fafafa',
  panel:  '#f5f5f5',
  border: '#e5e5e5',
  teal:   '#14b8a6',
  text:   '#171717',
  muted:  '#737373',
  secure: '#3b82f6',
  dark:   '#171717',
} as const;

export default function LoginScreen() {
  const [isLoading, setIsLoading]           = useState(false);
  const [remember, setRemember]             = useState(false);
  const formDataRef                          = useRef<LoginFormData | null>(null);
  const setUser                              = useAuthStore((s) => s.setUser);

  const btnScale = useSharedValue(1);
  const btnStyle = useAnimatedStyle(() => ({ transform: [{ scale: btnScale.value }] }));

  const animateBtn = () => {
    btnScale.value = withSequence(
      withTiming(0.98, { duration: 20 }),
      withTiming(1.02, { duration: 100 }),
      withTiming(1.0,  { duration: 100 })
    );
  };

  const {
    control,
    handleSubmit,
    formState: { errors, isValid },
    watch,
  } = useForm<LoginFormData>({
    resolver:        zodResolver(loginSchema),
    mode:            'onChange',
    reValidateMode:  'onChange',
    defaultValues:   { email: '', password: '' },
  });

  const emailVal = watch('email', '');
  const passVal  = watch('password', '');

  const onSubmit = useCallback((data: LoginFormData) => {
    formDataRef.current = data;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    animateBtn();
    setIsLoading(true);
  }, []);

  const onLoadingComplete = useCallback(() => {
    const data = formDataRef.current;
    if (data) {
      setUser({
        email:            data.email,
        firstName:        '',
        lastName:         '',
        avatar:           null,
        homepageRedirect: '/(tabs)',
      });
    }
    setIsLoading(false);
    router.replace('/(tabs)');
  }, [setUser]);

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: C.bg }]} edges={['top', 'bottom']}>
      <ScanLine color={C.teal} height={SCREEN_H} />

      {/* ── Header ─────────────────────────────────────────────────────── */}
      <View style={[styles.header, { borderBottomColor: C.teal }]}>
        <View style={styles.headerLeft}>
          <StatusDot color={C.teal} size={8} />
          <Text style={styles.headerTitle}>{'[AUTH-TERM]'}</Text>
        </View>
        <Text style={styles.version}>v3.2.1</Text>
      </View>

      {/* ── Form ───────────────────────────────────────────────────────── */}
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
        <ScrollView
          contentContainerStyle={styles.scroll}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled">

          {/* Protocol label */}
          <Text style={styles.protocolLabel}>LOGIN PROTOCOL</Text>
          <View style={[styles.divider, { backgroundColor: C.teal }]} />

          {/* Email */}
          <Controller
            control={control}
            name="email"
            render={({ field: { value, onChange, onBlur } }) => (
              <InputField
                label="Email Address"
                placeholder="user@example.com"
                value={value}
                onChangeText={onChange}
                onBlur={onBlur}
                error={errors.email?.message}
                isValid={!errors.email && emailVal.length > 0}
                keyboardType="email-address"
                autoCapitalize="none"
                autoCorrect={false}
                textContentType="emailAddress"
              />
            )}
          />

          <View style={[styles.fieldDivider, { backgroundColor: C.border }]} />

          {/* Password */}
          <Controller
            control={control}
            name="password"
            render={({ field: { value, onChange, onBlur } }) => (
              <InputField
                label="Password"
                placeholder="••••••••"
                value={value}
                onChangeText={onChange}
                onBlur={onBlur}
                error={errors.password?.message}
                isValid={!errors.password && passVal.length >= 6}
                showPasswordToggle
                secureTextEntry
                textContentType="password"
              />
            )}
          />

          <View style={[styles.fieldDivider, { backgroundColor: C.border }]} />

          {/* Remember + Forgot row */}
          <View style={styles.rememberRow}>
            <TouchableOpacity
              style={styles.rememberLeft}
              onPress={() => setRemember((v) => !v)}
              activeOpacity={0.7}>
              <View
                style={[
                  styles.checkbox,
                  { borderColor: remember ? C.teal : C.muted },
                  remember && { backgroundColor: C.teal },
                ]}>
                {remember && <Text style={styles.checkboxTick}>✓</Text>}
              </View>
              <Text style={styles.rememberText}>Remember Session</Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() => {}}
              hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
              <Text style={[styles.forgotText, { color: C.teal }]}>Forgot Password?</Text>
            </TouchableOpacity>
          </View>

          <View style={[styles.fieldDivider, { backgroundColor: C.border }]} />

          {/* Buttons */}
          <View style={styles.btnRow}>
            {/* Secondary: REGISTER */}
            <TouchableOpacity
              onPress={() => {
                Haptics.selectionAsync();
                router.push('/(auth)/register');
              }}
              style={[styles.btnSecondary, { borderColor: C.teal }]}>
              <Text style={[styles.btnTextSecondary, { color: C.teal }]}>REGISTER</Text>
            </TouchableOpacity>

            {/* Primary: LOGIN */}
            <Animated.View style={[styles.flex, btnStyle]}>
              <TouchableOpacity
                onPress={handleSubmit(onSubmit)}
                disabled={!isValid || isLoading}
                style={[
                  styles.btnPrimary,
                  {
                    backgroundColor: !isValid ? C.muted : C.teal,
                    opacity: !isValid ? 0.6 : 1,
                  },
                ]}>
                <Text style={styles.btnTextPrimary}>LOGIN</Text>
              </TouchableOpacity>
            </Animated.View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>

      {/* ── Footer ─────────────────────────────────────────────────────── */}
      <View style={[styles.footer, { borderTopColor: C.border }]}>
        <Text style={[styles.footerText, { color: C.secure }]}>
          {'SECURE CONNECTION ◆'}
        </Text>
      </View>

      <LoadingOverlay visible={isLoading} onComplete={onLoadingComplete} />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe:   { flex: 1 },
  flex:   { flex: 1 },
  header: {
    flexDirection:    'row',
    alignItems:       'center',
    justifyContent:   'space-between',
    paddingHorizontal: Spacing.md,
    paddingVertical:  12,
    borderBottomWidth: Border.normal,
    backgroundColor:  '#f5f5f5',
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems:    'center',
    gap:           8,
  },
  headerTitle: {
    fontFamily:    Fonts.subheading,
    fontSize:      FontSize.sm,
    fontWeight:    '700',
    color:         '#14b8a6',
    letterSpacing: 2,
  },
  version: {
    fontFamily:    Fonts.mono,
    fontSize:      FontSize.xs,
    color:         '#737373',
    letterSpacing: 1,
  },
  scroll: {
    flexGrow: 1,
    padding:  Spacing.md,
    gap:      Spacing.sm,
  },
  protocolLabel: {
    fontFamily:    Fonts.subheading,
    fontSize:      FontSize.md,
    fontWeight:    '700',
    color:         '#171717',
    letterSpacing: 3,
    marginBottom:  4,
  },
  divider: {
    height:       2,
    marginBottom: Spacing.md,
  },
  fieldDivider: {
    height:        1,
    marginVertical: Spacing.sm,
  },
  rememberRow: {
    flexDirection:  'row',
    alignItems:     'center',
    justifyContent: 'space-between',
    paddingVertical: 4,
  },
  rememberLeft: {
    flexDirection: 'row',
    alignItems:    'center',
    gap:           8,
  },
  checkbox: {
    width:       18,
    height:      18,
    borderWidth: Border.normal,
    alignItems:  'center',
    justifyContent: 'center',
  },
  checkboxTick: {
    fontFamily: Fonts.monoBold,
    fontSize:   10,
    fontWeight: '700',
    color:      '#f5f5f5',
  },
  rememberText: {
    fontFamily:    Fonts.mono,
    fontSize:      FontSize.xs,
    color:         '#737373',
    letterSpacing: 0.5,
  },
  forgotText: {
    fontFamily:    Fonts.mono,
    fontSize:      FontSize.xs,
    letterSpacing: 0.5,
  },
  btnRow: {
    flexDirection: 'row',
    gap:           Spacing.sm,
    marginTop:     Spacing.sm,
  },
  btnSecondary: {
    flex:           1,
    height:         52,
    borderWidth:    Border.normal,
    alignItems:     'center',
    justifyContent: 'center',
  },
  btnTextSecondary: {
    fontFamily:    Fonts.monoBold,
    fontSize:      FontSize.sm,
    fontWeight:    '700',
    letterSpacing: 2,
  },
  btnPrimary: {
    flex:           1,
    height:         52,
    alignItems:     'center',
    justifyContent: 'center',
  },
  btnTextPrimary: {
    fontFamily:    Fonts.monoBold,
    fontSize:      FontSize.sm,
    fontWeight:    '700',
    letterSpacing: 2,
    color:         '#fafafa',
  },
  footer: {
    paddingHorizontal: Spacing.md,
    paddingVertical:   12,
    borderTopWidth:    Border.thin,
    alignItems:        'center',
  },
  footerText: {
    fontFamily:    Fonts.mono,
    fontSize:      FontSize.xs,
    letterSpacing: 1,
  },
});
