import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';

import { NeuralColors, Fonts, FontSize, Spacing, Border } from '@/constants/theme';

interface FooterSectionProps {
  onGridRules: () => void;
  onAbortSync: () => void;
}

export function FooterSection({ onGridRules, onAbortSync }: FooterSectionProps) {
  return (
    <View style={styles.container}>
      {/* Node identifier — Orbitron on dark box */}
      <Text style={styles.nodeId}>{'◈ DAVAO NEURAL NODE'}</Text>
      <Text style={styles.subline}>{'// v1.0.0 :: UPLINK STABLE'}</Text>

      {/* Links row */}
      <View style={styles.linksRow}>
        <TouchableOpacity onPress={onGridRules} activeOpacity={0.7}>
          <Text style={styles.link}>GRID RULES</Text>
        </TouchableOpacity>
        <Text style={styles.separator}> | </Text>
        <TouchableOpacity onPress={onAbortSync} activeOpacity={0.7}>
          <Text style={[styles.link, styles.abortLink]}>ABORT SYNC</Text>
        </TouchableOpacity>
      </View>

      <Text style={styles.ascii}>{'─────────────────────────────────'}</Text>
      <Text style={styles.copyright}>{'[END_OF_TRANSMISSION]'}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: NeuralColors.darkBox,       // #363636 — dark footer (BOX 7)
    padding:         Spacing.lg,                 // 24px
    borderTopWidth:  Border.normal,              // 2px
    borderTopColor:  NeuralColors.bluePrimary,   // #0F88E1 accent
    alignItems:      'center',
    gap:             Spacing.sm,
  },
  nodeId: {
    fontFamily:    Fonts.subheading,             // Orbitron_700Bold
    fontSize:      FontSize.base,               // 16px
    color:         NeuralColors.lightText,      // #E8E8E8 on dark
    fontWeight:    '700',
    letterSpacing: 3,
    textAlign:     'center',
  },
  subline: {
    fontFamily:    Fonts.mono,
    fontSize:      FontSize.xs,
    color:         NeuralColors.mediumBox,      // #707070 on dark
    letterSpacing: 1,
    textAlign:     'center',
  },
  linksRow: {
    flexDirection: 'row',
    alignItems:    'center',
    marginTop:     Spacing.xs,
  },
  link: {
    fontFamily:         Fonts.mono,
    fontSize:           FontSize.xs,
    color:              NeuralColors.blueSecondary, // #509AD2
    letterSpacing:      2,
    textDecorationLine: 'underline',
  },
  abortLink: {
    color: NeuralColors.mainBg,                // #E8E8E8 for abort
  },
  separator: {
    fontFamily: Fonts.mono,
    fontSize:   FontSize.xs,
    color:      NeuralColors.mediumBox,        // #707070
  },
  ascii: {
    fontFamily: Fonts.mono,
    fontSize:   FontSize.xs,
    color:      NeuralColors.mediumBox,        // #707070
    marginTop:  Spacing.xs,
  },
  copyright: {
    fontFamily:    Fonts.mono,
    fontSize:      FontSize.xs,
    color:         NeuralColors.mediumBox,     // #707070
    letterSpacing: 1,
  },
});
