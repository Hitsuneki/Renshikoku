import React, { useEffect, useCallback } from 'react';
import {
  Alert,
  Dimensions,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
} from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';

import { QuizCard } from '@/components/quiz/QuizCard';
import { TimerDisplay } from '@/components/quiz/TimerDisplay';
import { ScanLine } from '@/components/quiz/ScanLine';
import { useQuizStore } from '@/stores/quizStore';
import { useThemeStore } from '@/stores/themeStore';
import { Fonts, FontSize, Spacing, Border } from '@/constants/theme';

const { height: SCREEN_HEIGHT } = Dimensions.get('window');

export default function QuizScreen() {
  const {
    questions,
    currentQuestion: currentIdx,
    answers,
    timerSeconds,
    timerTotal,
    isComplete,
    isRunning,
    answerQuestion,
    nextQuestion,
    prevQuestion,
    submitQuiz,
    tickTimer,
  } = useQuizStore();

  const { colors } = useThemeStore();

  const totalQ = questions.length;
  const current = questions[currentIdx];

  // Navigate to results when quiz completes
  useEffect(() => {
    if (isComplete) {
      router.replace('/results');
    }
  }, [isComplete]);

  // Redirect if no quiz is running
  useEffect(() => {
    if (!isRunning && !isComplete && questions.length === 0) {
      router.replace('/');
    }
  }, [isRunning, isComplete, questions.length]);

  // Timer countdown
  useEffect(() => {
    if (!isRunning || isComplete) return;
    const interval = setInterval(() => {
      tickTimer();
    }, 1000);
    return () => clearInterval(interval);
  }, [isRunning, isComplete, tickTimer]);

  // Animated progress bar
  const progressAnim = useSharedValue(0);
  useEffect(() => {
    if (totalQ > 0) {
      progressAnim.value = withTiming(((currentIdx + 1) / totalQ) * 100, { duration: 300 });
    }
  }, [currentIdx, totalQ]);
  const progressStyle = useAnimatedStyle(() => ({
    width: `${progressAnim.value}%` as any,
  }));

  const handleSelect = useCallback(
    (key: string) => {
      if (!current) return;
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      if (current.type === 'checkbox') {
        const existing = (answers[current.id] as string[] | undefined) ?? [];
        const updated = existing.includes(key)
          ? existing.filter((k) => k !== key)
          : [...existing, key];
        answerQuestion(current.id, updated);
      } else {
        answerQuestion(current.id, key);
      }
    },
    [current, answers, answerQuestion]
  );

  const handleNext = useCallback(() => {
    if (!answers[current?.id]) {
      Alert.alert('NO INPUT', 'Select an answer before proceeding.', [{ text: 'OK' }]);
      return;
    }
    if (currentIdx < totalQ - 1) {
      nextQuestion();
    } else {
      Alert.alert('SUBMIT QUIZ', 'Submit your answers?', [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'SUBMIT',
          onPress: () => {
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
            submitQuiz();
          },
        },
      ]);
    }
  }, [answers, current, currentIdx, totalQ, nextQuestion, submitQuiz]);

  const handleBack = useCallback(() => {
    if (isRunning) {
      Alert.alert('ABORT QUIZ?', 'Progress will be lost.', [
        { text: 'Continue Quiz', style: 'cancel' },
        { text: 'ABORT', style: 'destructive', onPress: () => router.back() },
      ]);
    } else {
      router.back();
    }
  }, [isRunning]);

  if (!current || questions.length === 0) return null;

  const answeredCount = Object.keys(answers).length;
  const scoreLabel = `${answeredCount}/${totalQ} ANSWERED`;

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.background }]} edges={['top', 'bottom']}>
      <ScanLine color={colors.scanLine} height={SCREEN_HEIGHT} />

      {/* Header */}
      <View style={[styles.header, { backgroundColor: colors.panel, borderBottomColor: colors.accent }]}>
        <TouchableOpacity onPress={handleBack} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
          <Text style={[styles.backBtn, { color: colors.textMuted }]}>{'← ABORT'}</Text>
        </TouchableOpacity>
        <Text style={[styles.headerTitle, { color: colors.accent }]}>
          {`QUESTION ${currentIdx + 1}/${totalQ}`}
        </Text>
        <Text style={[styles.headerStatus, { color: colors.textMuted }]}>
          {'[ACTIVE]'}
        </Text>
      </View>

      {/* Progress bar */}
      <View style={[styles.progressTrack, { backgroundColor: colors.borderMuted }]}>
        <Animated.View
          style={[styles.progressFill, { backgroundColor: colors.accent }, progressStyle]}
        />
      </View>

      {/* Question area */}
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled">
        <QuizCard
          question={current}
          selectedAnswer={answers[current.id]}
          onSelect={handleSelect}
          colors={colors}
        />
      </ScrollView>

      {/* Navigation bar */}
      <View style={[styles.navBar, { backgroundColor: colors.panel, borderTopColor: colors.borderMuted }]}>
        {/* PREV */}
        <TouchableOpacity
          onPress={() => { Haptics.selectionAsync(); prevQuestion(); }}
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

        {/* Progress dots */}
        <View style={styles.dotsContainer}>
          {questions.map((_, i) => (
            <View
              key={i}
              style={[
                styles.dot,
                {
                  backgroundColor:
                    i === currentIdx
                      ? colors.accent
                      : answers[questions[i]?.id]
                      ? colors.success
                      : colors.borderMuted,
                },
              ]}
            />
          ))}
        </View>

        {/* NEXT / SUBMIT */}
        <TouchableOpacity
          onPress={handleNext}
          style={[styles.navBtn, { borderColor: colors.accent }]}>
          <Text style={[styles.navBtnText, { color: colors.accent }]}>
            {currentIdx < totalQ - 1 ? 'NEXT ▶' : 'SUBMIT'}
          </Text>
        </TouchableOpacity>
      </View>

      {/* Status bar */}
      <View style={[styles.statusBar, { backgroundColor: colors.panelDark, borderTopColor: colors.accent }]}>
        <Text style={[styles.statusText, { color: colors.textMuted }]}>{scoreLabel}</Text>
        <TimerDisplay
          seconds={timerSeconds}
          total={timerTotal}
          textColor={undefined}
        />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.md,
    paddingVertical: 10,
    borderBottomWidth: Border.normal,
  },
  backBtn: {
    fontFamily: Fonts.monoBold,
    fontSize: FontSize.sm,
    letterSpacing: 1,
  },
  headerTitle: {
    fontFamily: Fonts.subheading,
    fontSize: FontSize.sm,
    fontWeight: '700',
    letterSpacing: 2,
  },
  headerStatus: {
    fontFamily: Fonts.mono,
    fontSize: FontSize.xs,
    letterSpacing: 1,
  },
  progressTrack: {
    height: 3,
  },
  progressFill: {
    height: 3,
  },
  scrollContent: {
    flexGrow: 1,
    paddingBottom: Spacing.md,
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
    paddingHorizontal: 14,
  },
  navBtnText: {
    fontFamily: Fonts.monoBold,
    fontSize: FontSize.sm,
    fontWeight: '700',
    letterSpacing: 1,
  },
  dotsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    flex: 1,
    justifyContent: 'center',
    gap: 4,
  },
  dot: {
    width: 7,
    height: 7,
    borderRadius: 0,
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
    letterSpacing: 1,
  },
});
