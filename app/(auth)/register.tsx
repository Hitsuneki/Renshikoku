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
import { useForm, Controller, useWatch } from 'react-hook-form';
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
import { registerSchema, RegisterFormData } from '@/validation/authSchemas';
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
  error:  '#ef4444',
  success:'#22c55e',
  warning:'#f59e0b',
} as const;

// Password strength ────────────────────────────────────────────────────────────
const STRENGTH_CONFIG = [
  { label: 'WEAK',   color: C.error   },
  { label: 'FAIR',   color: C.warning  },
  { label: 'GOOD',   color: '#3b82f6'  },
  { label: 'STRONG', color: C.success  },
] as const;

function getStrength(pwd: string): number {
  let score = 0;
  if (pwd.length >= 8)           score++;
  if (/[A-Z]/.test(pwd))        score++;
  if (/[0-9]/.test(pwd))        score++;
  if (/[^a-zA-Z0-9]/.test(pwd)) score++;
  return score;
}

const REQUIREMENTS = [
  { label: 'At least 8 characters',  test: (p: string) => p.length >= 8 },
  { label: 'One uppercase letter',    test: (p: string) => /[A-Z]/.test(p) },
  { label: 'One number',             test: (p: string) => /[0-9]/.test(p) },
] as const;

export default function RegisterScreen() {
  const [isLoading, setIsLoading] = useState(false);
  const formDataRef                = useRef<RegisterFormData | null>(null);
  const setPendingEmail            = useAuthStore((s) => s.setPendingEmail);

  const btnScale = useSharedValue(1);
  const btnStyle = useAnimatedStyle(() => ({ transform: [{ scale: btnScale.value }] }));

  const {
    control,
    handleSubmit,
    formState: { errors, isValid },
  } = useForm<RegisterFormData>({
    resolver:       zodResolver(registerSchema),
    mode:           'onChange',
    reValidateMode: 'onChange',
    defaultValues:  { email: '', password: '', confirmPassword: '' },
  });

  const emailVal    = useWatch({ control, name: 'email',    defaultValue: '' });
  const passwordVal = useWatch({ control, name: 'password', defaultValue: '' });

  const strength     = getStrength(passwordVal);
  const strengthConf = STRENGTH_CONFIG[Math.max(0, strength - 1)];

  const onSubmit = useCallback((data: RegisterFormData) => {
    formDataRef.current = data;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    btnScale.value = withSequence(
      withTiming(0.98, { duration: 20 }),
      withTiming(1.02, { duration: 100 }),
      withTiming(1.0,  { duration: 100 })
    );
    setIsLoading(true);
  }, []);

  const onLoadingComplete = useCallback(() => {
    const data = formDataRef.current;
    if (data) setPendingEmail(data.email);
    setIsLoading(false);
    router.push('/(auth)/setup');
  }, [setPendingEmail]);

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

          <Text style={styles.protocolLabel}>REGISTRATION PROTOCOL</Text>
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
                isValid={!errors.password && passwordVal.length >= 8}
                showPasswordToggle
                secureTextEntry
                textContentType="newPassword"
              />
            )}
          />

          {/* Strength meter */}
          {passwordVal.length > 0 && (
            <View style={styles.strengthSection}>
              <View style={styles.strengthBars}>
                {[1, 2, 3, 4].map((lvl) => (
                  <View
                    key={lvl}
                    style={[
                      styles.strengthBar,
                      {
                        backgroundColor:
                          lvl <= strength ? strengthConf.color : C.border,
                      },
                    ]}
                  />
                ))}
              </View>
              {strength > 0 && (
                <Text style={[styles.strengthLabel, { color: strengthConf.color }]}>
                  {strengthConf.label}
                </Text>
              )}
            </View>
          )}

          {/* Requirements checklist */}
          <View style={[styles.requirementBox, { borderColor: C.border }]}>
            <Text style={styles.reqTitle}>{'// Password Requirements'}</Text>
            {REQUIREMENTS.map(({ label, test }) => {
              const met = test(passwordVal);
              return (
                <View key={label} style={styles.reqRow}>
                  <Text style={[styles.reqBullet, { color: met ? C.success : C.muted }]}>
                    {met ? '✓' : '•'}
                  </Text>
                  <Text style={[styles.reqText, { color: met ? C.text : C.muted }]}>
                    {label}
                  </Text>
                </View>
              );
            })}
          </View>

          <View style={[styles.fieldDivider, { backgroundColor: C.border }]} />

          {/* Confirm Password */}
          <Controller
            control={control}
            name="confirmPassword"
            render={({ field: { value, onChange, onBlur } }) => (
              <InputField
                label="Confirm Password"
                placeholder="••••••••"
                value={value}
                onChangeText={onChange}
                onBlur={onBlur}
                error={errors.confirmPassword?.message}
                isValid={
                  !errors.confirmPassword &&
                  value.length > 0 &&
                  value === passwordVal
                }
                showPasswordToggle
                secureTextEntry
                textContentType="newPassword"
              />
            )}
          />

          <View style={[styles.fieldDivider, { backgroundColor: C.border }]} />

          {/* Buttons */}
          <View style={styles.btnRow}>
            <TouchableOpacity
              onPress={() => {
                Haptics.selectionAsync();
                router.back();
              }}
              style={[styles.btnSecondary, { borderColor: C.muted }]}>
              <Text style={[styles.btnTextSecondary, { color: C.muted }]}>LOGIN</Text>
            </TouchableOpacity>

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
                <Text style={styles.btnTextPrimary}>REGISTER</Text>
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
  safe:  { flex: 1 },
  flex:  { flex: 1 },
  header: {
    flexDirection:     'row',
    alignItems:        'center',
    justifyContent:    'space-between',
    paddingHorizontal: Spacing.md,
    paddingVertical:   12,
    borderBottomWidth: Border.normal,
    backgroundColor:   '#f5f5f5',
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
    height:         1,
    marginVertical: Spacing.sm,
  },
  strengthSection: {
    flexDirection: 'row',
    alignItems:    'center',
    gap:           8,
    marginTop:     6,
  },
  strengthBars: {
    flexDirection: 'row',
    gap:           4,
    flex:          1,
  },
  strengthBar: {
    flex:   1,
    height: 4,
  },
  strengthLabel: {
    fontFamily:    Fonts.monoBold,
    fontSize:      FontSize.xs,
    fontWeight:    '700',
    letterSpacing: 1,
    minWidth:      50,
  },
  requirementBox: {
    borderWidth: 1,
    padding:     Spacing.sm,
    gap:         4,
  },
  reqTitle: {
    fontFamily:    Fonts.mono,
    fontSize:      FontSize.xs,
    color:         '#737373',
    letterSpacing: 1,
    marginBottom:  4,
  },
  reqRow: {
    flexDirection: 'row',
    alignItems:    'center',
    gap:           8,
  },
  reqBullet: {
    fontFamily:  Fonts.monoBold,
    fontSize:    FontSize.sm,
    fontWeight:  '700',
    width:       14,
    textAlign:   'center',
  },
  reqText: {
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
