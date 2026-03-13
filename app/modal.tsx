import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';

import { GlitchButton } from '@/components/glitch-button';
import { NeuralColors, Fonts, FontSize, Spacing, Border } from '@/constants/theme';

export default function ModalScreen() {
  return (
    <View style={styles.container}>
      <Text style={styles.prompt}>{'> SYNC_SEQUENCE: AWAITING_AUTH'}</Text>

      {/* H1 48px Orbitron */}
      <Text style={styles.title}>{'NEURAL\nSYNC NODE'}</Text>

      <Text style={styles.desc}>
        {'Authenticate to unlock your full neural dashboard.\nSync scores, streaks & compete globally.'}
      </Text>

      {/* Divider */}
      <View style={styles.divider} />

      {/* Feature list */}
      <View style={styles.features}>
        {[
          '◈ Persistent score tracking',
          '◈ Global leaderboard ranking',
          '◈ Streak & XP system',
          '◈ Probe history & analytics',
        ].map((f) => (
          <Text key={f} style={styles.featureItem}>{f}</Text>
        ))}
      </View>

      {/* Actions */}
      <View style={styles.actions}>
        <GlitchButton
          label="REGISTER NODE"
          variant="primary"
          size="lg"
          fullWidth
          onPress={() => router.back()}
        />
        <GlitchButton
          label="LOGIN"
          variant="secondary"
          size="lg"
          fullWidth
          onPress={() => router.back()}
          style={{ marginTop: Spacing.sm }}
        />
        <GlitchButton
          label="← ABORT SYNC"
          variant="ghost"
          size="md"
          fullWidth
          onPress={() => router.back()}
          style={{ marginTop: Spacing.sm }}
        />
      </View>

      <Text style={styles.hint}>{'// Feature coming soon — stay synced'}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex:            1,
    backgroundColor: NeuralColors.lightBox,      // #D9D9D9 — BOX 1
    padding:         Spacing.lg,
    paddingTop:      Spacing.xl,
  },
  prompt: {
    fontFamily:    Fonts.mono,
    fontSize:      FontSize.xs,
    color:         NeuralColors.blueSecondary,   // #509AD2
    letterSpacing: 1,
    marginBottom:  Spacing.md,
  },
  title: {
    fontFamily:    Fonts.heading,                // Orbitron_900Black — H1 48px
    fontSize:      FontSize.hero,               // 48px
    fontWeight:    '900',
    color:         NeuralColors.textBlack,      // #000000
    letterSpacing: 2,
    lineHeight:    52,
    marginBottom:  Spacing.md,
  },
  desc: {
    fontFamily:    Fonts.mono,
    fontSize:      FontSize.base,               // 16px
    color:         NeuralColors.mediumBox,      // #707070
    letterSpacing: 0.5,
    lineHeight:    24,
    marginBottom:  Spacing.lg,
  },
  divider: {
    height:          Border.normal,
    backgroundColor: NeuralColors.mediumBox,    // #707070
    marginBottom:    Spacing.lg,
  },
  features: {
    gap:          Spacing.sm,
    marginBottom: Spacing.xl,
  },
  featureItem: {
    fontFamily:    Fonts.mono,
    fontSize:      FontSize.base,
    color:         NeuralColors.bluePrimary,    // #0F88E1
    letterSpacing: 1,
  },
  actions: {
    marginBottom: Spacing.lg,
  },
  hint: {
    fontFamily:    Fonts.mono,
    fontSize:      FontSize.xs,
    color:         NeuralColors.mediumBox,      // #707070
    letterSpacing: 1,
    textAlign:     'center',
  },
});
