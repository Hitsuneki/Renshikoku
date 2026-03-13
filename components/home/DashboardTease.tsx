import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { GlitchButton } from '@/components/glitch-button';
import { LeaderGrid } from './LeaderGrid';
import { NeuralColors, Fonts, FontSize, Spacing, Border } from '@/constants/theme';
import { leaderboard, mockUserStats } from '@/data/mockData';

interface DashboardTeaseProps {
  onEnterDashboard: () => void;
  onChallengeGrid: () => void;
}

export function DashboardTease({ onEnterDashboard, onChallengeGrid }: DashboardTeaseProps) {
  return (
    <View style={styles.container}>
      {/* Section header */}
      <View style={styles.sectionHeader}>
        <Text style={styles.sectionLabel}>{'[ LIVE_GRID_DASHBOARD ]'}</Text>
        <View style={styles.liveDot} />
      </View>

      <Text style={styles.sectionSub}>{'// Central neural hub — login required'}</Text>

      {/* Locked user stats — light box with blue border */}
      <View style={styles.statsBlock}>
        <LockedStatRow label="YOUR SCORE"  value={mockUserStats.score}  />
        <LockedStatRow label="STREAK"      value={mockUserStats.streak} />
        <LockedStatRow label="GLOBAL RANK" value={mockUserStats.rank}   />
        <LockedStatRow label="PROBES DONE" value={mockUserStats.probes} />
      </View>

      {/* Unlock banner — dark box border */}
      <View style={styles.unlockBanner}>
        <Text style={styles.unlockText}>
          {'⚠  Your Score: LOCKED | Streak: LOCKED'}
        </Text>
        <Text style={styles.unlockSub}>Unlock by completing SYNC →</Text>
      </View>

      {/* Leaderboard */}
      <View style={styles.leaderSection}>
        <Text style={styles.leaderLabel}>{'// TOP_NODES :: LEADERGRID'}</Text>
        <LeaderGrid entries={leaderboard} maxShown={5} />
      </View>

      {/* Action buttons */}
      <View style={styles.actions}>
        <GlitchButton
          label="CHALLENGE GRID"
          variant="secondary"
          size="md"
          fullWidth
          onPress={onChallengeGrid}
        />
        <GlitchButton
          label="ENTER DASHBOARD ›"
          variant="primary"
          size="lg"
          fullWidth
          onPress={onEnterDashboard}
          style={{ marginTop: Spacing.sm }}
        />
      </View>
    </View>
  );
}

function LockedStatRow({ label, value }: { label: string; value: string }) {
  const isLocked = value === 'LOCKED';
  return (
    <View style={styles.statRow}>
      <Text style={styles.statLabel}>{label}</Text>
      <Text style={[styles.statValue, isLocked && styles.statLocked]}>
        {isLocked ? '██ LOCKED' : value}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor:   NeuralColors.mainBg,      // #E8E8E8
    padding:           Spacing.md,               // 24px
    borderBottomWidth: Border.thin,
    borderBottomColor: NeuralColors.mediumBox,   // #707070
  },
  sectionHeader: {
    flexDirection:  'row',
    alignItems:     'center',
    gap:            Spacing.sm,
    marginBottom:   Spacing.xs,
  },
  sectionLabel: {
    fontFamily:    Fonts.subheading,             // Orbitron_700Bold
    fontSize:      FontSize.base,               // 16px
    color:         NeuralColors.textBlack,      // #000000
    letterSpacing: 2,
  },
  liveDot: {
    width:           8,
    height:          8,
    borderRadius:    4,
    backgroundColor: NeuralColors.bluePrimary,  // #0F88E1
  },
  sectionSub: {
    fontFamily:    Fonts.mono,
    fontSize:      FontSize.xs,
    color:         NeuralColors.mediumBox,      // #707070
    marginBottom:  Spacing.md,
    letterSpacing: 1,
  },
  statsBlock: {
    borderWidth:     Border.normal,             // 2px
    borderColor:     NeuralColors.bluePrimary,  // #0F88E1
    marginBottom:    Spacing.md,
    backgroundColor: NeuralColors.lightBox,     // #D9D9D9 — BOX 1
  },
  statRow: {
    flexDirection:     'row',
    justifyContent:    'space-between',
    alignItems:        'center',
    paddingVertical:   Spacing.sm,
    paddingHorizontal: Spacing.md,
    borderBottomWidth: Border.thin,
    borderBottomColor: NeuralColors.mediumBox,  // #707070 divider
  },
  statLabel: {
    fontFamily:    Fonts.mono,
    fontSize:      FontSize.xs,
    color:         NeuralColors.mediumBox,      // #707070
    letterSpacing: 1,
  },
  statValue: {
    fontFamily:    Fonts.monoBold,
    fontSize:      FontSize.sm,
    color:         NeuralColors.textBlack,      // #000000
    fontWeight:    '600',
    letterSpacing: 1,
  },
  statLocked: {
    color: NeuralColors.darkBox,               // #363636 for locked state
  },
  unlockBanner: {
    borderWidth:     Border.normal,             // 2px
    borderColor:     NeuralColors.darkBox,      // #363636
    padding:         Spacing.md,
    marginBottom:    Spacing.lg,
    backgroundColor: NeuralColors.lightBox,     // #D9D9D9
  },
  unlockText: {
    fontFamily:    Fonts.monoBold,
    fontSize:      FontSize.sm,
    color:         NeuralColors.darkBox,        // #363636
    fontWeight:    '700',
    letterSpacing: 1,
    marginBottom:  Spacing.xs,
  },
  unlockSub: {
    fontFamily:    Fonts.mono,
    fontSize:      FontSize.xs,
    color:         NeuralColors.mediumBox,      // #707070
    letterSpacing: 1,
  },
  leaderSection: {
    marginBottom: Spacing.lg,
  },
  leaderLabel: {
    fontFamily:    Fonts.mono,
    fontSize:      FontSize.xs,
    color:         NeuralColors.mediumBox,      // #707070
    letterSpacing: 1,
    marginBottom:  Spacing.sm,
  },
  actions: {
    gap: Spacing.sm,
  },
});
