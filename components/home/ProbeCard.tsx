import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { GlitchButton } from '@/components/glitch-button';
import { NeuralColors, Fonts, FontSize, Spacing, Border } from '@/constants/theme';
import { ProbeCardData } from '@/data/mockData';

interface ProbeCardProps {
  probe: ProbeCardData;
  onStartProbe: (id: string) => void;
}

// Difficulty colors — strict 7-color palette only
const DIFFICULTY_COLOR: Record<ProbeCardData['difficulty'], string> = {
  EASY:   NeuralColors.blueSecondary, // #509AD2
  MEDIUM: NeuralColors.bluePrimary,   // #0F88E1
  HARD:   NeuralColors.darkBox,       // #363636
};

const DIFFICULTY_TEXT: Record<ProbeCardData['difficulty'], string> = {
  EASY:   NeuralColors.lightText,   // light on secondary blue
  MEDIUM: NeuralColors.lightText,   // light on primary blue
  HARD:   NeuralColors.lightText,   // light on dark box
};

export function ProbeCard({ probe, onStartProbe }: ProbeCardProps) {
  return (
    <View style={styles.card}>
      {/* Difficulty accent bar */}
      <View style={[styles.topBar, { backgroundColor: DIFFICULTY_COLOR[probe.difficulty] }]} />

      {/* Header row */}
      <View style={styles.headerRow}>
        <Text style={styles.tag}>[{probe.tag}]</Text>
        <View style={[styles.difficultyBadge, { backgroundColor: DIFFICULTY_COLOR[probe.difficulty] }]}>
          <Text style={[styles.difficultyText, { color: DIFFICULTY_TEXT[probe.difficulty] }]}>
            {probe.difficulty}
          </Text>
        </View>
      </View>

      {/* Title — H2 32px Orbitron */}
      <Text style={styles.title}>{probe.title}</Text>

      {/* Stats grid — medium gray boxes */}
      <View style={styles.statsGrid}>
        <View style={styles.statItem}>
          <Text style={styles.statLabel}>Q_COUNT</Text>
          <Text style={styles.statVal}>{probe.questionCount}</Text>
        </View>
        <View style={[styles.statItem, styles.statMiddle]}>
          <Text style={styles.statLabel}>AVG_SCORE</Text>
          <Text style={[styles.statVal, { color: NeuralColors.bluePrimary }]}>{probe.avgScore}%</Text>
        </View>
        <View style={styles.statItem}>
          <Text style={styles.statLabel}>SYNCED</Text>
          <Text style={styles.statVal}>{(probe.synced / 1000).toFixed(1)}K</Text>
        </View>
      </View>

      {/* START PROBE — primary blue border, dark bg = main CTA */}
      <GlitchButton
        label="START PROBE ›"
        variant="primary"
        size="sm"
        fullWidth
        onPress={() => onStartProbe(probe.id)}
        style={styles.probeBtn}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: NeuralColors.lightBox,      // #D9D9D9 — BOX 1
    borderWidth:     Border.normal,              // 2px
    borderColor:     NeuralColors.bluePrimary,   // #0F88E1
    marginBottom:    Spacing.md,
    overflow:        'hidden',
  },
  topBar: {
    height: 4,
    width:  '100%',
  },
  headerRow: {
    flexDirection:     'row',
    justifyContent:    'space-between',
    alignItems:        'center',
    paddingHorizontal: Spacing.md,
    paddingTop:        Spacing.md,
    paddingBottom:     Spacing.xs,
  },
  tag: {
    fontFamily:    Fonts.mono,
    fontSize:      FontSize.xs,
    color:         NeuralColors.mediumBox,       // #707070
    letterSpacing: 1,
  },
  difficultyBadge: {
    paddingHorizontal: Spacing.sm,
    paddingVertical:   2,
  },
  difficultyText: {
    fontFamily:    Fonts.monoBold,
    fontSize:      FontSize.xs,
    fontWeight:    '700',
    letterSpacing: 2,
  },
  title: {
    fontFamily:        Fonts.subheading,         // Orbitron_700Bold — H2 32px
    fontSize:          FontSize.xl,              // 32px
    color:             NeuralColors.textBlack,   // #000000
    letterSpacing:     1,
    paddingHorizontal: Spacing.md,
    paddingBottom:     Spacing.md,
    lineHeight:        38,
  },
  statsGrid: {
    flexDirection:  'row',
    borderTopWidth: Border.thin,                 // 1px
    borderTopColor: NeuralColors.mediumBox,      // #707070 divider
    backgroundColor: NeuralColors.mediumBox,     // #707070 — medium gray box stats
  },
  statItem: {
    flex:            1,
    paddingVertical: Spacing.sm,
    alignItems:      'center',
  },
  statMiddle: {
    borderLeftWidth:  Border.thin,
    borderLeftColor:  NeuralColors.lightBox,     // subtle inner divider
    borderRightWidth: Border.thin,
    borderRightColor: NeuralColors.lightBox,
  },
  statLabel: {
    fontFamily:    Fonts.mono,
    fontSize:      FontSize.xs,
    color:         NeuralColors.lightText,       // #E8E8E8 on medium gray
    letterSpacing: 1,
    marginBottom:  2,
  },
  statVal: {
    fontFamily: Fonts.monoBold,
    fontSize:   FontSize.md,
    color:      NeuralColors.mainBg,             // #E8E8E8 on medium gray
  },
  probeBtn: {
    borderWidth:    0,
    borderTopWidth: Border.normal,               // 2px blue top border
    borderTopColor: NeuralColors.bluePrimary,
  },
});
