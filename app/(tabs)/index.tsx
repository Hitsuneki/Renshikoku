import React, { useCallback } from 'react';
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

import { ScanLine } from '@/components/quiz/ScanLine';
import { StatusDot } from '@/components/quiz/StatusDot';
import { useThemeStore } from '@/stores/themeStore';
import { useQuizStore } from '@/stores/quizStore';
import { useSettingsStore } from '@/stores/settingsStore';
import { useAuthStore } from '@/stores/authStore';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { GlitchButton } from '@/components/glitch-button';
import { ThemeColorSet, Fonts, FontSize, Spacing, Border } from '@/constants/theme';

const { height: SCREEN_HEIGHT } = Dimensions.get('window');

export default function HomeScreen() {
  const { colors, mode, toggleTheme } = useThemeStore();
  const { startQuiz, highScore } = useQuizStore();
  const { questions, timerSeconds } = useSettingsStore();
  const { isAuthenticated, user, logout } = useAuthStore();

  const handleStartQuiz = useCallback(() => {
    startQuiz(questions, timerSeconds);
    router.push('/quiz');
  }, [questions, timerSeconds, startQuiz]);

  const totalQ = questions.length;
  const mm = Math.floor(timerSeconds / 60).toString().padStart(2, '0');
  const ss = (timerSeconds % 60).toString().padStart(2, '0');

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.background }]} edges={['top']}>
      {/* Scan line overlay */}
      <ScanLine color={colors.scanLine} height={SCREEN_HEIGHT} />

      {/* Header */}
      <View style={[styles.header, { backgroundColor: colors.panel, borderBottomColor: colors.accent }]}>
        <View style={styles.headerLeft}>
          <StatusDot color={colors.success} size={8} />
          <Text style={[styles.headerTitle, { color: colors.accent }]}>QUIZ TERMINAL</Text>
        </View>
        <View style={styles.headerRight}>
          <Text style={[styles.versionTag, { color: colors.textMuted }]}>v2.1.3</Text>
          <TouchableOpacity onPress={toggleTheme} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
            <IconSymbol
              size={20}
              name={mode === 'dark' ? 'sun.max.fill' : 'moon.fill'}
              color={colors.textMuted}
            />
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView
        contentContainerStyle={styles.body}
        showsVerticalScrollIndicator={false}
        bounces={false}>

        {/* Status banner */}
        <View style={[styles.statusBanner, { borderColor: colors.accent, backgroundColor: colors.panel }]}>
          <Text style={[styles.statusLine, { color: colors.textMuted }]}>
            {'> NEURAL_QUIZ_SYSTEM :: ONLINE'}
          </Text>
          <Text style={[styles.statusLine, { color: colors.textMuted }]}>
            {'> AWAITING SESSION INIT...'}
          </Text>
        </View>

        {/* Stats row */}
        <View style={styles.statsRow}>
          <StatBox label="QUESTIONS" value={`${totalQ}`} colors={colors} />
          <StatBox label="TIMER" value={`${mm}:${ss}`} colors={colors} />
          <StatBox label="HIGH SCORE" value={`${highScore}/${totalQ}`} colors={colors} />
        </View>

        {/* Primary CTA */}
        <View style={[styles.ctaSection, { borderColor: colors.borderMuted }]}>
          <Text style={[styles.ctaLabel, { color: colors.textMuted }]}>
            {'── START NEW SESSION ──────────────────'}
          </Text>
          <GlitchButton
            label="⚡  START QUIZ"
            variant="primary"
            size="lg"
            fullWidth
            onPress={handleStartQuiz}
            style={{ borderColor: colors.accent, backgroundColor: colors.panelDark }}
          />
        </View>

        {/* Footer info */}
        <View style={[styles.footer, { borderTopColor: colors.borderMuted }]}>
          <Text style={[styles.footerText, { color: colors.textMuted }]}>
            {'// Use PREVIEW tab to test the quiz'}
          </Text>
          <Text style={[styles.footerText, { color: colors.textMuted }]}>
            {'// Use SETTINGS tab to manage questions & timer'}
          </Text>
          <Text style={[styles.footerLine, { color: colors.accent, opacity: 0.4 }]}>
            {'────────────────────────────────'}
          </Text>

          {/* Auth entry */}
          {isAuthenticated ? (
            <View style={styles.authRow}>
              <Text style={[styles.footerText, { color: colors.textMuted }]}>
                {`[USER: ${user?.firstName || user?.email || 'GUEST'}]`}
              </Text>
              <TouchableOpacity onPress={logout} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
                <Text style={[styles.authLink, { color: colors.danger }]}>SIGN OUT</Text>
              </TouchableOpacity>
            </View>
          ) : (
            <TouchableOpacity onPress={() => router.push('/(auth)/login')}>
              <Text style={[styles.authLink, { color: colors.accent }]}>
                {'→ SIGN IN / REGISTER'}
              </Text>
            </TouchableOpacity>
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

function StatBox({
  label,
  value,
  colors,
}: {
  label: string;
  value: string;
  colors: ThemeColorSet;
}) {
  return (
    <View style={[styles.statBox, { borderColor: colors.borderMuted, backgroundColor: colors.panel }]}>
      <Text style={[styles.statLabel, { color: colors.textMuted }]}>{label}</Text>
      <Text style={[styles.statValue, { color: colors.accent }]}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.md,
    paddingVertical: 12,
    borderBottomWidth: Border.normal,
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  headerTitle: {
    fontFamily: Fonts.subheading,
    fontSize: FontSize.sm,
    letterSpacing: 3,
    fontWeight: '700',
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  versionTag: {
    fontFamily: Fonts.mono,
    fontSize: FontSize.xs,
    letterSpacing: 1,
  },
  body: {
    flexGrow: 1,
    padding: Spacing.md,
    gap: Spacing.md,
  },
  statusBanner: {
    borderWidth: Border.normal,
    padding: Spacing.md,
  },
  statusLine: {
    fontFamily: Fonts.mono,
    fontSize: FontSize.sm,
    letterSpacing: 1,
    lineHeight: 20,
  },
  statsRow: {
    flexDirection: 'row',
    gap: Spacing.sm,
  },
  statBox: {
    flex: 1,
    borderWidth: Border.normal,
    padding: Spacing.sm,
    alignItems: 'center',
  },
  statLabel: {
    fontFamily: Fonts.mono,
    fontSize: FontSize.xs,
    letterSpacing: 1,
  },
  statValue: {
    fontFamily: Fonts.monoBold,
    fontSize: FontSize.md,
    letterSpacing: 1,
    marginTop: 2,
    fontWeight: '700',
  },
  ctaSection: {
    borderWidth: Border.normal,
    padding: Spacing.md,
    gap: Spacing.md,
  },
  ctaLabel: {
    fontFamily: Fonts.mono,
    fontSize: FontSize.xs,
    letterSpacing: 1,
  },
  footer: {
    borderTopWidth: Border.thin,
    paddingTop: Spacing.md,
    gap: 6,
  },
  footerText: {
    fontFamily: Fonts.mono,
    fontSize: FontSize.xs,
    letterSpacing: 1,
    lineHeight: 18,
  },
  footerLine: {
    fontFamily: Fonts.mono,
    fontSize: FontSize.xs,
    letterSpacing: 0,
  },
  authRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  authLink: {
    fontFamily: Fonts.monoBold,
    fontSize: FontSize.xs,
    fontWeight: '700',
    letterSpacing: 1,
  },
});
