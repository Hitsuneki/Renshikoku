import React, { useState, useEffect, useCallback, useRef } from 'react';
import {
  Dimensions,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect } from 'expo-router';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
} from 'react-native-reanimated';

import { QuizCard } from '@/components/quiz/QuizCard';
import { TimerDisplay } from '@/components/quiz/TimerDisplay';
import { ScanLine } from '@/components/quiz/ScanLine';
import { useSettingsStore } from '@/stores/settingsStore';
import { useThemeStore } from '@/stores/themeStore';
import { Fonts, FontSize, Spacing, Border } from '@/constants/theme';

const { height: SCREEN_HEIGHT } = Dimensions.get('window');

export default function PreviewScreen() {
  const { questions, timerSeconds } = useSettingsStore();
  const { colors } = useThemeStore();

  const [currentIdx, setCurrentIdx] = useState(0);
  const [demoTimer, setDemoTimer] = useState(timerSeconds);
  const [isRunning, setIsRunning] = useState(false);
  const [isDone, setIsDone] = useState(false);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const totalQ = questions.length;
  const current = questions[currentIdx];

  const stopTimer = useCallback(() => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
    setIsRunning(false);
  }, []);

  const resetDemo = useCallback(() => {
    stopTimer();
    setCurrentIdx(0);
    setDemoTimer(timerSeconds);
    setIsDone(false);
  }, [timerSeconds, stopTimer]);

  const startTimer = useCallback(() => {
    if (intervalRef.current) clearInterval(intervalRef.current);
    setIsRunning(true);
    setIsDone(false);
    intervalRef.current = setInterval(() => {
      setDemoTimer((prev) => {
        if (prev <= 1) {
          stopTimer();
          setIsDone(true);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  }, [stopTimer]);

  // Reset on settings timer change
  useEffect(() => {
    resetDemo();
  }, [timerSeconds]);

  // Start/stop when tab focused/unfocused
  useFocusEffect(
    useCallback(() => {
      resetDemo();
      startTimer();
      return () => {
        stopTimer();
      };
    }, [timerSeconds])
  );

  // Progress bar animation
  const progressAnim = useSharedValue(0);
  useEffect(() => {
    if (totalQ > 0) {
      progressAnim.value = withTiming(((currentIdx + 1) / totalQ) * 100, { duration: 300 });
    }
  }, [currentIdx, totalQ]);
  const progressStyle = useAnimatedStyle(() => ({
    width: `${progressAnim.value}%` as any,
  }));

  if (questions.length === 0) {
    return (
      <SafeAreaView style={[styles.safe, { backgroundColor: colors.background }]} edges={['top', 'bottom']}>
        <View style={[styles.emptyState, { borderColor: colors.borderMuted }]}>
          <Text style={[styles.emptyText, { color: colors.textMuted }]}>
            {'// No questions configured'}
          </Text>
          <Text style={[styles.emptyText, { color: colors.textMuted }]}>
            {'// Go to SETTINGS tab to add questions'}
          </Text>
        </View>
      </SafeAreaView>
    );
  }

  if (isDone) {
    return (
      <SafeAreaView style={[styles.safe, { backgroundColor: colors.background }]} edges={['top', 'bottom']}>
        <ScanLine color={colors.scanLine} height={SCREEN_HEIGHT} />
        <View style={[styles.doneContainer, { borderColor: colors.accent, backgroundColor: colors.panel }]}>
          <Text style={[styles.doneTitle, { color: colors.accent }]}>
            {'[DEMO COMPLETE]'}
          </Text>
          <Text style={[styles.doneSubtitle, { color: colors.textMuted }]}>
            {'// Timer expired — preview session ended'}
          </Text>
          <TouchableOpacity
            onPress={resetDemo}
            style={[styles.restartBtn, { backgroundColor: colors.accent }]}>
            <Text style={[styles.restartBtnText, { color: colors.panelDark }]}>
              {'↺ RESTART PREVIEW'}
            </Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.background }]} edges={['top', 'bottom']}>
      <ScanLine color={colors.scanLine} height={SCREEN_HEIGHT} />

      {/* Header */}
      <View style={[styles.header, { backgroundColor: colors.panel, borderBottomColor: colors.borderMuted }]}>
        <Text style={[styles.demoTag, { color: colors.warning }]}>{'[PREVIEW MODE · DEMO]'}</Text>
        <Text style={[styles.progress, { color: colors.textMuted }]}>
          {`${currentIdx + 1}/${totalQ}`}
        </Text>
      </View>

      {/* Progress bar */}
      <View style={[styles.progressTrack, { backgroundColor: colors.borderMuted }]}>
        <Animated.View
          style={[styles.progressFill, { backgroundColor: colors.warning }, progressStyle]}
        />
      </View>

      {/* Read-only quiz card */}
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {current && (
          <QuizCard
            question={current}
            selectedAnswer={undefined}
            onSelect={() => {}}
            readonly
            colors={colors}
          />
        )}
        <Text style={[styles.readonlyHint, { color: colors.textMuted }]}>
          {'// Preview mode — answers are disabled'}
        </Text>
      </ScrollView>

      {/* Nav row */}
      <View style={[styles.navBar, { backgroundColor: colors.panel, borderTopColor: colors.borderMuted }]}>
        <TouchableOpacity
          onPress={() => setCurrentIdx((i) => Math.max(0, i - 1))}
          disabled={currentIdx === 0}
          style={[
            styles.navBtn,
            {
              borderColor: currentIdx === 0 ? colors.borderMuted : colors.accent,
              opacity: currentIdx === 0 ? 0.35 : 1,
            },
          ]}>
          <Text style={[styles.navBtnText, { color: colors.accent }]}>{'◀ PREV'}</Text>
        </TouchableOpacity>

        <TouchableOpacity
          onPress={resetDemo}
          style={[styles.navBtn, { borderColor: colors.borderMuted }]}>
          <Text style={[styles.navBtnText, { color: colors.textMuted }]}>{'↺ RESET'}</Text>
        </TouchableOpacity>

        <TouchableOpacity
          onPress={() => setCurrentIdx((i) => Math.min(totalQ - 1, i + 1))}
          disabled={currentIdx === totalQ - 1}
          style={[
            styles.navBtn,
            {
              borderColor: currentIdx === totalQ - 1 ? colors.borderMuted : colors.accent,
              opacity: currentIdx === totalQ - 1 ? 0.35 : 1,
            },
          ]}>
          <Text style={[styles.navBtnText, { color: colors.accent }]}>{'NEXT ▶'}</Text>
        </TouchableOpacity>
      </View>

      {/* Status bar */}
      <View style={[styles.statusBar, { backgroundColor: colors.panelDark, borderTopColor: colors.warning }]}>
        <Text style={[styles.statusText, { color: colors.warning }]}>
          {'DEMO SESSION'}
        </Text>
        <TimerDisplay seconds={demoTimer} total={timerSeconds} />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  emptyState: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    margin: Spacing.md,
    borderWidth: Border.normal,
    padding: Spacing.md,
    gap: Spacing.sm,
  },
  emptyText: {
    fontFamily: Fonts.mono,
    fontSize: FontSize.sm,
    letterSpacing: 1,
    textAlign: 'center',
  },
  doneContainer: {
    flex: 1,
    margin: Spacing.md,
    borderWidth: Border.normal,
    alignItems: 'center',
    justifyContent: 'center',
    padding: Spacing.md,
    gap: Spacing.md,
  },
  doneTitle: {
    fontFamily: Fonts.subheading,
    fontSize: FontSize.base,
    fontWeight: '700',
    letterSpacing: 3,
  },
  doneSubtitle: {
    fontFamily: Fonts.mono,
    fontSize: FontSize.sm,
    letterSpacing: 1,
    textAlign: 'center',
  },
  restartBtn: {
    paddingVertical: 12,
    paddingHorizontal: Spacing.md,
  },
  restartBtnText: {
    fontFamily: Fonts.monoBold,
    fontSize: FontSize.sm,
    fontWeight: '700',
    letterSpacing: 2,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.md,
    paddingVertical: 10,
    borderBottomWidth: Border.normal,
  },
  demoTag: {
    fontFamily: Fonts.monoBold,
    fontSize: FontSize.sm,
    fontWeight: '700',
    letterSpacing: 1,
  },
  progress: {
    fontFamily: Fonts.mono,
    fontSize: FontSize.sm,
    letterSpacing: 1,
  },
  progressTrack: { height: 3 },
  progressFill: { height: 3 },
  scrollContent: {
    flexGrow: 1,
    paddingBottom: Spacing.md,
  },
  readonlyHint: {
    fontFamily: Fonts.mono,
    fontSize: FontSize.xs,
    letterSpacing: 1,
    textAlign: 'center',
    paddingVertical: Spacing.sm,
  },
  navBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderTopWidth: Border.thin,
    gap: Spacing.sm,
  },
  navBtn: {
    borderWidth: Border.normal,
    paddingVertical: 8,
    paddingHorizontal: 12,
  },
  navBtnText: {
    fontFamily: Fonts.monoBold,
    fontSize: FontSize.sm,
    fontWeight: '700',
    letterSpacing: 1,
  },
  statusBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: Spacing.md,
    paddingVertical: 10,
    borderTopWidth: Border.normal,
  },
  statusText: {
    fontFamily: Fonts.mono,
    fontSize: FontSize.sm,
    letterSpacing: 2,
  },
});
