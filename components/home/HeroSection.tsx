import React, { useEffect } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  withRepeat,
  withSequence,
} from 'react-native-reanimated';

import { GlitchButton } from '@/components/glitch-button';
import { NeuralColors, Fonts, FontSize, Spacing, Border } from '@/constants/theme';

interface HeroSectionProps {
  onSyncPress: () => void;
}

export function HeroSection({ onSyncPress }: HeroSectionProps) {
  const cursorOpacity = useSharedValue(1);
  const titleOffsetX  = useSharedValue(0);

  useEffect(() => {
    cursorOpacity.value = withRepeat(
      withSequence(
        withTiming(0, { duration: 500 }),
        withTiming(1, { duration: 500 }),
      ),
      -1,
      false,
    );
  }, []);

  useEffect(() => {
    const glitch = () => {
      titleOffsetX.value = withSequence(
        withTiming(-2, { duration: 30 }),
        withTiming(2,  { duration: 30 }),
        withTiming(0,  { duration: 30 }),
      );
      setTimeout(glitch, 4000 + Math.random() * 3000);
    };
    const t = setTimeout(glitch, 2000);
    return () => clearTimeout(t);
  }, []);

  const cursorStyle = useAnimatedStyle(() => ({ opacity: cursorOpacity.value }));
  const titleStyle  = useAnimatedStyle(() => ({ transform: [{ translateX: titleOffsetX.value }] }));

  return (
    <View style={styles.container}>
      {/* Boot prompt — small Roboto Mono */}
      <Text style={styles.topLabel}>{'> NEURAL_BOOT_SEQUENCE: INITIATED'}</Text>

      {/* H1 — 48px Orbitron on light box (#D9D9D9) */}
      <Animated.View style={[styles.titleRow, titleStyle]}>
        <Text style={styles.h1} numberOfLines={2} adjustsFontSizeToFit>
          {'NEURAL\nQUIZ SYNC'}
        </Text>
        <Animated.Text style={[styles.cursor, cursorStyle]}>█</Animated.Text>
      </Animated.View>

      {/* Subtitle */}
      <Text style={styles.subtitle}>{'// Probe your mind-matrix'}</Text>

      {/* Mute divider */}
      <View style={styles.divider} />

      {/* Stats row — medium gray boxes */}
      <View style={styles.statsRow}>
        <StatPill label="NODES"  value="13"    />
        <StatPill label="UPTIME" value="99.7%" />
        <StatPill label="SYNCED" value="6.4K"  />
      </View>

      {/* Primary CTA — dark box bg + blue border */}
      <GlitchButton
        label="⚡  SYNC NOW"
        variant="primary"
        size="lg"
        fullWidth
        onPress={onSyncPress}
      />
    </View>
  );
}

function StatPill({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.statPill}>
      <Text style={styles.statLabel}>{label}</Text>
      <Text style={styles.statValue}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor:   NeuralColors.lightBox,    // #D9D9D9 — BOX 1
    padding:           Spacing.md,               // 24px
    paddingTop:        Spacing.xl,               // 48px
    borderBottomWidth: Border.normal,            // 2px
    borderBottomColor: NeuralColors.bluePrimary, // #0F88E1 accent
  },
  topLabel: {
    fontFamily:    Fonts.mono,                   // Roboto Mono
    fontSize:      FontSize.xs,                  // 12px
    color:         NeuralColors.blueSecondary,   // #509AD2
    letterSpacing: 1,
    marginBottom:  Spacing.md,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems:    'flex-end',
    marginBottom:  Spacing.sm,
  },
  h1: {
    fontFamily:    Fonts.heading,                // Orbitron_900Black
    fontSize:      FontSize.hero,               // 48px
    color:         NeuralColors.textBlack,      // #000000
    letterSpacing: 2,
    lineHeight:    52,
    flex:          1,
  },
  cursor: {
    fontFamily:   Fonts.mono,
    fontSize:     FontSize.xxl,
    color:        NeuralColors.bluePrimary,     // #0F88E1
    marginLeft:   Spacing.sm,
    marginBottom: 4,
  },
  subtitle: {
    fontFamily:    Fonts.mono,                  // Roboto Mono
    fontSize:      FontSize.base,               // 16px
    color:         NeuralColors.mediumBox,      // #707070
    letterSpacing: 1,
    marginBottom:  Spacing.md,
  },
  divider: {
    height:          Border.thin,
    backgroundColor: NeuralColors.mediumBox,    // #707070 mute divider
    marginBottom:    Spacing.md,
  },
  statsRow: {
    flexDirection: 'row',
    gap:           Spacing.sm,
    marginBottom:  Spacing.md,
  },
  statPill: {
    flex:        1,
    borderWidth: Border.normal,                  // 2px
    borderColor: NeuralColors.bluePrimary,       // #0F88E1
    padding:     Spacing.sm,
    alignItems:  'center',
    backgroundColor: NeuralColors.mainBg,        // #E8E8E8
  },
  statLabel: {
    fontFamily:    Fonts.mono,
    fontSize:      FontSize.xs,
    color:         NeuralColors.mediumBox,       // #707070
    letterSpacing: 1,
  },
  statValue: {
    fontFamily:    Fonts.monoBold,
    fontSize:      FontSize.md,
    color:         NeuralColors.bluePrimary,     // #0F88E1
    letterSpacing: 1,
    marginTop:     2,
  },
});
