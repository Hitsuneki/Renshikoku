import React, { useRef, useState, useCallback } from 'react';
import {
  Alert,
  Dimensions,
  Image,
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
import * as ImagePicker from 'expo-image-picker';
import * as Haptics from 'expo-haptics';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  withSequence,
} from 'react-native-reanimated';

import { ScanLine } from '@/components/quiz/ScanLine';
import { StatusDot } from '@/components/quiz/StatusDot';
import { InputField } from '@/components/auth/InputField';
import { LoadingOverlay } from '@/components/auth/LoadingOverlay';
import { setupSchema, SetupFormData } from '@/validation/authSchemas';
import { useAuthStore } from '@/stores/authStore';
import { Fonts, FontSize, Spacing, Border } from '@/constants/theme';

const { height: SCREEN_H } = Dimensions.get('window');

const C = {
  bg:       '#fafafa',
  panel:    '#f5f5f5',
  border:   '#e5e5e5',
  teal:     '#14b8a6',
  text:     '#171717',
  muted:    '#737373',
  secure:   '#3b82f6',
  success:  '#22c55e',
  warning:  '#f59e0b',
  error:    '#ef4444',
} as const;

function buildBar(pct: number): string {
  const f = Math.floor(pct / 10);
  return '▓'.repeat(f) + '░'.repeat(10 - f);
}

export default function AccountSetupScreen() {
  const [isLoading, setIsLoading]           = useState(false);
  const [avatarUri, setAvatarUri]           = useState<string | null>(null);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [isUploading, setIsUploading]       = useState(false);
  const formDataRef                          = useRef<SetupFormData | null>(null);
  const { pendingEmail, setUser }            = useAuthStore();

  const btnScale = useSharedValue(1);
  const btnStyle = useAnimatedStyle(() => ({ transform: [{ scale: btnScale.value }] }));

  const {
    control,
    handleSubmit,
    formState: { errors, isValid },
  } = useForm<SetupFormData>({
    resolver:       zodResolver(setupSchema),
    mode:           'onChange',
    reValidateMode: 'onChange',
    defaultValues:  { firstName: '', lastName: '', homepageRedirect: '' },
  });

  const firstName = useWatch({ control, name: 'firstName', defaultValue: '' });
  const lastName  = useWatch({ control, name: 'lastName',  defaultValue: '' });

  // Avatar initials
  const initials = `${firstName.trim().charAt(0).toUpperCase()}${lastName.trim().charAt(0).toUpperCase()}`;

  // ── Image picker ───────────────────────────────────────────────────────────
  const simulateUpload = useCallback(() => {
    setIsUploading(true);
    setUploadProgress(0);
    let p = 0;
    const interval = setInterval(() => {
      p += 5;
      if (p >= 100) {
        clearInterval(interval);
        setUploadProgress(100);
        setIsUploading(false);
        return;
      }
      setUploadProgress(p);
    }, 50);
  }, []);

  const pickImage = useCallback(async (source: 'camera' | 'gallery') => {
    try {
      const perm =
        source === 'camera'
          ? await ImagePicker.requestCameraPermissionsAsync()
          : await ImagePicker.requestMediaLibraryPermissionsAsync();

      if (!perm.granted) {
        Alert.alert('Permission Required', 'Please allow access in your device settings.');
        return;
      }

      const result =
        source === 'camera'
          ? await ImagePicker.launchCameraAsync({
              allowsEditing: true,
              aspect:        [1, 1],
              quality:       0.8,
            })
          : await ImagePicker.launchImageLibraryAsync({
              mediaTypes: ImagePicker.MediaTypeOptions.Images,
              allowsEditing: true,
              aspect:        [1, 1],
              quality:       0.8,
            });

      if (!result.canceled && result.assets[0]) {
        setAvatarUri(result.assets[0].uri);
        simulateUpload();
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      }
    } catch {
      Alert.alert('Error', 'Could not open image picker.');
    }
  }, [simulateUpload]);

  const removeAvatar = useCallback(() => {
    setAvatarUri(null);
    setUploadProgress(0);
    setIsUploading(false);
  }, []);

  // ── Submit ─────────────────────────────────────────────────────────────────
  const onSubmit = useCallback((data: SetupFormData) => {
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
    if (data) {
      setUser({
        email:            pendingEmail ?? '',
        firstName:        data.firstName.trim(),
        lastName:         data.lastName.trim(),
        avatar:           avatarUri,
        homepageRedirect: data.homepageRedirect?.trim() || '/(tabs)',
      });
    }
    setIsLoading(false);
    router.replace('/(tabs)');
  }, [pendingEmail, avatarUri, setUser]);

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: C.bg }]} edges={['top', 'bottom']}>
      <ScanLine color={C.teal} height={SCREEN_H} />

      {/* ── Header ─────────────────────────────────────────────────────── */}
      <View style={[styles.header, { borderBottomColor: C.teal }]}>
        <View style={styles.headerLeft}>
          <StatusDot color={C.teal} size={8} />
          <Text style={styles.headerTitle}>{'[PROFILE SETUP]'}</Text>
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

          <Text style={styles.protocolLabel}>COMPLETE REGISTRATION</Text>
          <View style={[styles.divider, { backgroundColor: C.teal }]} />

          {/* ── Avatar section ─────────────────────────────────────────── */}
          <View style={[styles.avatarSection, { borderColor: C.border }]}>
            <Text style={styles.sectionLabel}>{'// AVATAR UPLOAD TERMINAL'}</Text>

            <View style={styles.avatarRow}>
              {/* Preview circle */}
              <View style={[styles.avatarCircle, { borderColor: C.teal }]}>
                {avatarUri ? (
                  <Image source={{ uri: avatarUri }} style={styles.avatarImage} />
                ) : (
                  <Text style={[styles.avatarInitials, { color: C.teal }]}>
                    {initials || '?'}
                  </Text>
                )}
              </View>

              {/* Picker buttons */}
              <View style={styles.pickerBtns}>
                <TouchableOpacity
                  onPress={() => pickImage('camera')}
                  style={[styles.pickerBtn, { borderColor: C.teal }]}>
                  <Text style={[styles.pickerBtnText, { color: C.teal }]}>CAMERA</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  onPress={() => pickImage('gallery')}
                  style={[styles.pickerBtn, { borderColor: C.teal }]}>
                  <Text style={[styles.pickerBtnText, { color: C.teal }]}>GALLERY</Text>
                </TouchableOpacity>
                {avatarUri && (
                  <TouchableOpacity
                    onPress={removeAvatar}
                    style={[styles.pickerBtn, { borderColor: C.error }]}>
                    <Text style={[styles.pickerBtnText, { color: C.error }]}>REMOVE</Text>
                  </TouchableOpacity>
                )}
              </View>
            </View>

            {/* Upload progress */}
            {(isUploading || uploadProgress > 0) && (
              <View style={styles.uploadProgress}>
                <Text style={[styles.uploadLabel, { color: C.muted }]}>
                  {`UPLOAD PROGRESS: ${buildBar(uploadProgress)} ${uploadProgress}%`}
                </Text>
                <View style={[styles.uploadTrack, { backgroundColor: C.border }]}>
                  <View
                    style={[
                      styles.uploadFill,
                      { backgroundColor: C.teal, width: `${uploadProgress}%` },
                    ]}
                  />
                </View>
                <Text style={[styles.uploadHint, { color: C.muted }]}>
                  {'// Max 5MB · Square aspect ratio · JPG/PNG'}
                </Text>
              </View>
            )}
          </View>

          {/* ── Live preview ───────────────────────────────────────────── */}
          {(firstName || lastName) && (
            <View style={[styles.previewRow, { borderColor: C.border, backgroundColor: C.panel }]}>
              <View style={[styles.previewAvatar, { borderColor: C.teal }]}>
                <Text style={[styles.previewInitials, { color: C.teal }]}>{initials}</Text>
              </View>
              <View>
                <Text style={styles.previewName}>
                  {[firstName.trim(), lastName.trim()].filter(Boolean).join(' ') || '—'}
                </Text>
                <Text style={[styles.previewEmail, { color: C.muted }]}>
                  {pendingEmail || '—'}
                </Text>
              </View>
            </View>
          )}

          {/* ── Name fields ────────────────────────────────────────────── */}
          <View style={[styles.fieldDivider, { backgroundColor: C.border }]} />

          <Controller
            control={control}
            name="firstName"
            render={({ field: { value, onChange, onBlur } }) => (
              <InputField
                label="First Name"
                placeholder="John"
                value={value}
                onChangeText={onChange}
                onBlur={onBlur}
                error={errors.firstName?.message}
                isValid={!errors.firstName && value.trim().length > 0}
                autoCapitalize="words"
                textContentType="givenName"
              />
            )}
          />

          <View style={[styles.fieldDivider, { backgroundColor: C.border }]} />

          <Controller
            control={control}
            name="lastName"
            render={({ field: { value, onChange, onBlur } }) => (
              <InputField
                label="Last Name"
                placeholder="Doe"
                value={value}
                onChangeText={onChange}
                onBlur={onBlur}
                error={errors.lastName?.message}
                isValid={!errors.lastName && value.trim().length > 0}
                autoCapitalize="words"
                textContentType="familyName"
              />
            )}
          />

          <View style={[styles.fieldDivider, { backgroundColor: C.border }]} />

          {/* ── Homepage redirect ──────────────────────────────────────── */}
          <Controller
            control={control}
            name="homepageRedirect"
            render={({ field: { value, onChange, onBlur } }) => (
              <InputField
                label="Homepage Redirect (optional)"
                placeholder="/dashboard"
                value={value ?? ''}
                onChangeText={onChange}
                onBlur={onBlur}
                error={errors.homepageRedirect?.message}
                autoCapitalize="none"
                autoCorrect={false}
              />
            )}
          />
          <Text style={[styles.fieldHint, { color: C.muted }]}>
            {'// Leave empty to use default dashboard'}
          </Text>

          <View style={[styles.fieldDivider, { backgroundColor: C.border }]} />

          {/* ── Buttons ────────────────────────────────────────────────── */}
          <View style={styles.btnRow}>
            <TouchableOpacity
              onPress={() => {
                Haptics.selectionAsync();
                router.back();
              }}
              style={[styles.btnSecondary, { borderColor: C.muted }]}>
              <Text style={[styles.btnTextSecondary, { color: C.muted }]}>{'← BACK'}</Text>
            </TouchableOpacity>

            <Animated.View style={[styles.flex, btnStyle]}>
              <TouchableOpacity
                onPress={handleSubmit(onSubmit)}
                disabled={!isValid || isLoading || isUploading}
                style={[
                  styles.btnPrimary,
                  {
                    backgroundColor: !isValid ? C.muted : C.teal,
                    opacity: !isValid || isUploading ? 0.6 : 1,
                  },
                ]}>
                <Text style={styles.btnTextPrimary}>COMPLETE SETUP</Text>
              </TouchableOpacity>
            </Animated.View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>

      {/* ── Footer ─────────────────────────────────────────────────────── */}
      <View style={[styles.footer, { borderTopColor: C.border }]}>
        <Text style={[styles.footerText, { color: C.secure }]}>
          {'SESSION READY ◆'}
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
  // Avatar ──────────────────────────────────────────────────────────────────
  avatarSection: {
    borderWidth: 1,
    padding:     Spacing.sm,
    gap:         Spacing.sm,
  },
  sectionLabel: {
    fontFamily:    Fonts.mono,
    fontSize:      FontSize.xs,
    color:         '#737373',
    letterSpacing: 1,
  },
  avatarRow: {
    flexDirection: 'row',
    alignItems:    'center',
    gap:           Spacing.md,
  },
  avatarCircle: {
    width:          150,
    height:         150,
    borderRadius:   75,
    borderWidth:    2,
    alignItems:     'center',
    justifyContent: 'center',
    overflow:       'hidden',
    backgroundColor: '#f5f5f5',
  },
  avatarImage: {
    width:  150,
    height: 150,
  },
  avatarInitials: {
    fontFamily: Fonts.heading,
    fontSize:   48,
    fontWeight: '900',
  },
  pickerBtns: {
    flex: 1,
    gap:  Spacing.sm,
  },
  pickerBtn: {
    borderWidth:    Border.normal,
    paddingVertical: 10,
    alignItems:     'center',
  },
  pickerBtnText: {
    fontFamily:    Fonts.monoBold,
    fontSize:      FontSize.xs,
    fontWeight:    '700',
    letterSpacing: 1,
  },
  uploadProgress: {
    gap: 4,
  },
  uploadLabel: {
    fontFamily:    Fonts.mono,
    fontSize:      FontSize.xs,
    letterSpacing: 0.5,
  },
  uploadTrack: {
    height: 4,
  },
  uploadFill: {
    height: 4,
  },
  uploadHint: {
    fontFamily:    Fonts.mono,
    fontSize:      9,
    letterSpacing: 0.5,
  },
  // Preview ─────────────────────────────────────────────────────────────────
  previewRow: {
    flexDirection:  'row',
    alignItems:     'center',
    gap:            Spacing.sm,
    borderWidth:    1,
    padding:        Spacing.sm,
  },
  previewAvatar: {
    width:          48,
    height:         48,
    borderRadius:   24,
    borderWidth:    2,
    alignItems:     'center',
    justifyContent: 'center',
    backgroundColor: '#f5f5f5',
  },
  previewInitials: {
    fontFamily:  Fonts.monoBold,
    fontSize:    FontSize.base,
    fontWeight:  '700',
    color:       '#14b8a6',
  },
  previewName: {
    fontFamily:    Fonts.monoBold,
    fontSize:      FontSize.md,
    fontWeight:    '700',
    color:         '#171717',
    letterSpacing: 1,
  },
  previewEmail: {
    fontFamily:    Fonts.mono,
    fontSize:      FontSize.xs,
    letterSpacing: 0.5,
  },
  fieldHint: {
    fontFamily:    Fonts.mono,
    fontSize:      FontSize.xs,
    letterSpacing: 0.5,
  },
  // Buttons ─────────────────────────────────────────────────────────────────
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
