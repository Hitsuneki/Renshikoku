import React, { useEffect, useState } from 'react';
import {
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
  withSequence,
  withTiming,
  withDelay,
  Easing,
} from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';

import { ScanLine } from '@/components/quiz/ScanLine';
import { useQuizStore } from '@/stores/quizStore';
import { useSettingsStore } from '@/stores/settingsStore';
import { useThemeStore } from '@/stores/themeStore';
import { ThemeColorSet, Fonts, FontSize, Spacing, Border } from '@/constants/theme';

const { height: SCREEN_HEIGHT } = Dimensions.get('window');

type Rank = 'A' | 'B' | 'C' | 'D' | 'F';

function getRank(pct: number): Rank {
  if (pct >= 90) return 'A';
  if (pct >= 80) return 'B';
  if (pct >= 70) return 'C';
  if (pct >= 60) return 'D';
  return 'F';
}

function getRankColor(rank: Rank, colors: ThemeColorSet): string {
  switch (rank) {
    case 'A': return colors.accent;
    case 'B': return colors.success;
    case 'C': return '#3b82f6';
    case 'D': return colors.warning;
    case 'F': return colors.danger;
  }
}

export default function ResultsScreen() {
  const { lastScore, highScore, questions, resetQuiz, startQuiz } = useQuizStore();
  const { timerSeconds } = useSettingsStore();
  const { colors } = useThemeStore();

  const totalQ = questions.length;
  const pct = totalQ > 0 ? Math.round((lastScore / totalQ) * 100) : 0;
  const rank = getRank(pct);
  const rankColor = getRankColor(rank, colors);
  const isNewRecord = lastScore > 0 && lastScore === highScore && lastScore > 0;

  // Animated counting score
  const [displayScore, setDisplayScore] = useState(0);
  const [displayPct, setDisplayPct] = useState(0);

  useEffect(() => {
    let current = 0;
    const steps = 25;
    const step = lastScore / steps;
    const pctStep = pct / steps;
    const interval = setInterval(() => {
      current++;
      setDisplayScore(Math.min(Math.round(step * current), lastScore));
      setDisplayPct(Math.min(Math.round(pctStep * current), pct));
      if (current >= steps) clearInterval(interval);
    }, 20);

    if (isNewRecord) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    }

    return () => clearInterval(interval);
  }, []);

  // Rank badge pop animation
  const rankScale = useSharedValue(0);
  useEffect(() => {
    rankScale.value = withDelay(
      300,
      withSequence(
        withTiming(1.25, { duration: 280, easing: Easing.out(Easing.back(2)) }),
        withTiming(1.0, { duration: 150 })
      )
    );
  }, []);
  const rankStyle = useAnimatedStyle(() => ({ transform: [{ scale: rankScale.value }] }));

  // Chart bar animations (staggered)
  const chartBars = [lastScore / totalQ, (highScore / totalQ) || 0];
  const barAnims = [useSharedValue(0), useSharedValue(0)];
  useEffect(() => {
    barAnims.forEach((anim, i) => {
      anim.value = withDelay(
        i * 150 + 400,
        withTiming(chartBars[i], { duration: 500, easing: Easing.out(Easing.quad) })
      );
    });
  }, []);
  const barStyle0 = useAnimatedStyle(() => ({ height: barAnims[0].value * 80 }));
  const barStyle1 = useAnimatedStyle(() => ({ height: barAnims[1].value * 80 }));

  const handleRestart = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    startQuiz(questions, timerSeconds);
    router.replace('/quiz');
  };

  const handleHome = () => {
    resetQuiz();
    router.replace('/');
  };

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.background }]} edges={['top', 'bottom']}>
      <ScanLine color={colors.scanLine} height={SCREEN_HEIGHT} />

      {/* Header */}
      <View style={[styles.header, { backgroundColor: colors.panel, borderBottomColor: colors.accent }]}>
        <Text style={[styles.headerTitle, { color: colors.accent }]}>
          {'[SESSION COMPLETE]'}
        </Text>
      </View>

      <ScrollView contentContainerStyle={styles.body} showsVerticalScrollIndicator={false}>

        {/* Score block */}
        <View style={[styles.scoreBlock, { borderColor: colors.accent, backgroundColor: colors.panel }]}>
          <Text style={[styles.scoreLabel, { color: colors.textMuted }]}>FINAL SCORE</Text>
          <Text style={[styles.scoreNumber, { color: colors.accent }]}>
            {displayScore}/{totalQ}
          </Text>
          <Text style={[styles.pctText, { color: colors.text }]}>
            PERCENTAGE: {displayPct}%
          </Text>
        </View>

        {/* Rank badge */}
        <View style={styles.rankRow}>
          <Animated.View
            style={[
              styles.rankBadge,
              { borderColor: rankColor, backgroundColor: colors.panel },
              rankStyle,
            ]}>
            <Text style={[styles.rankLetter, { color: rankColor }]}>{rank}</Text>
          </Animated.View>
          <View style={styles.rankInfo}>
            <Text style={[styles.rankLabel, { color: colors.textMuted }]}>
              {`RANK: ${rank}`}
            </Text>
            {isNewRecord && (
              <Text style={[styles.newRecord, { color: colors.success }]}>
                {'★ NEW RECORD!'}
              </Text>
            )}
            <Text style={[styles.highScoreText, { color: colors.textMuted }]}>
              {`BEST: ${highScore}/${totalQ}`}
            </Text>
          </View>
        </View>

        {/* Performance chart */}
        <View style={[styles.chartSection, { borderColor: colors.borderMuted, backgroundColor: colors.panel }]}>
          <Text style={[styles.chartTitle, { color: colors.textMuted }]}>
            {'// PERFORMANCE VS BEST'}
          </Text>
          <View style={styles.chartBars}>
            <View style={styles.barGroup}>
              <Animated.View style={[styles.bar, { backgroundColor: colors.accent }, barStyle0]} />
              <Text style={[styles.barLabel, { color: colors.textMuted }]}>SCORE</Text>
              <Text style={[styles.barValue, { color: colors.accent }]}>{pct}%</Text>
            </View>
            <View style={[styles.chartDivider, { backgroundColor: colors.borderMuted }]} />
            <View style={styles.barGroup}>
              <Animated.View style={[styles.bar, { backgroundColor: colors.success }, barStyle1]} />
              <Text style={[styles.barLabel, { color: colors.textMuted }]}>BEST</Text>
              <Text style={[styles.barValue, { color: colors.success }]}>
                {totalQ > 0 ? Math.round((highScore / totalQ) * 100) : 0}%
              </Text>
            </View>
          </View>
        </View>

        {/* Actions */}
        <View style={styles.actions}>
          <TouchableOpacity
            onPress={handleRestart}
            style={[styles.actionBtn, { backgroundColor: colors.accent }]}>
            <Text style={[styles.actionBtnText, { color: colors.panelDark }]}>
              {'↺ RESTART QUIZ'}
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={handleHome}
            style={[styles.actionBtn, styles.actionBtnSecondary, { borderColor: colors.borderMuted }]}>
            <Text style={[styles.actionBtnText, { color: colors.textMuted }]}>
              {'← HOME'}
            </Text>
          </TouchableOpacity>
        </View>

      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  header: {
    paddingHorizontal: Spacing.md,
    paddingVertical: 12,
    borderBottomWidth: Border.normal,
    alignItems: 'center',
  },
  headerTitle: {
    fontFamily: Fonts.subheading,
    fontSize: FontSize.sm,
    fontWeight: '700',
    letterSpacing: 3,
  },
  body: {
    padding: Spacing.md,
    gap: Spacing.md,
    paddingBottom: Spacing.xl,
  },
  scoreBlock: {
    borderWidth: Border.normal,
    padding: Spacing.md,
    alignItems: 'center',
  },
  scoreLabel: {
    fontFamily: Fonts.mono,
    fontSize: FontSize.xs,
    letterSpacing: 3,
    marginBottom: Spacing.sm,
  },
  scoreNumber: {
    fontFamily: Fonts.heading,
    fontSize: FontSize.hero,
    fontWeight: '900',
    letterSpacing: 4,
  },
  pctText: {
    fontFamily: Fonts.monoBold,
    fontSize: FontSize.md,
    letterSpacing: 2,
    marginTop: Spacing.sm,
  },
  rankRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
  },
  rankBadge: {
    width: 72,
    height: 72,
    borderWidth: 3,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rankLetter: {
    fontFamily: Fonts.heading,
    fontSize: 40,
    fontWeight: '900',
  },
  rankInfo: {
    flex: 1,
    gap: 4,
  },
  rankLabel: {
    fontFamily: Fonts.monoBold,
    fontSize: FontSize.base,
    letterSpacing: 2,
    fontWeight: '700',
  },
  newRecord: {
    fontFamily: Fonts.monoBold,
    fontSize: FontSize.md,
    letterSpacing: 2,
    fontWeight: '700',
  },
  highScoreText: {
    fontFamily: Fonts.mono,
    fontSize: FontSize.sm,
    letterSpacing: 1,
  },
  chartSection: {
    borderWidth: Border.normal,
    padding: Spacing.md,
  },
  chartTitle: {
    fontFamily: Fonts.mono,
    fontSize: FontSize.xs,
    letterSpacing: 1,
    marginBottom: Spacing.md,
  },
  chartBars: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    height: 100,
    gap: Spacing.md,
  },
  barGroup: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'flex-end',
    gap: 4,
  },
  bar: {
    width: '60%',
    minHeight: 4,
  },
  barLabel: {
    fontFamily: Fonts.mono,
    fontSize: FontSize.xs,
    letterSpacing: 1,
  },
  barValue: {
    fontFamily: Fonts.monoBold,
    fontSize: FontSize.sm,
    fontWeight: '700',
    letterSpacing: 1,
  },
  chartDivider: {
    width: 1,
    height: '80%',
    alignSelf: 'center',
  },
  actions: {
    gap: Spacing.sm,
  },
  actionBtn: {
    height: 52,
    alignItems: 'center',
    justifyContent: 'center',
  },
  actionBtnSecondary: {
    borderWidth: Border.normal,
  },
  actionBtnText: {
    fontFamily: Fonts.monoBold,
    fontSize: FontSize.sm,
    fontWeight: '700',
    letterSpacing: 2,
  },
});
