import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { ProbeCard } from './ProbeCard';
import { NeuralColors, Fonts, FontSize, Spacing, Border } from '@/constants/theme';
import { probeCards } from '@/data/mockData';

interface ProbeSectionProps {
  onStartProbe: (id: string) => void;
}

export function ProbeSection({ onStartProbe }: ProbeSectionProps) {
  return (
    <View style={styles.container}>
      {/* Section header */}
      <View style={styles.sectionHeader}>
        <Text style={styles.sectionLabel}>{'[ ACTIVE_PROBES ]'}</Text>
        <Text style={styles.sectionCount}>{probeCards.length} LOADED</Text>
      </View>

      {probeCards.map((probe) => (
        <ProbeCard key={probe.id} probe={probe} onStartProbe={onStartProbe} />
      ))}

      <Text style={styles.hint}>{'// Guest mode: scores not persisted'}</Text>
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
    flexDirection:     'row',
    justifyContent:    'space-between',
    alignItems:        'center',
    marginBottom:      Spacing.md,
    paddingBottom:     Spacing.sm,
    borderBottomWidth: Border.normal,            // 2px
    borderBottomColor: NeuralColors.bluePrimary, // #0F88E1 accent underline
  },
  sectionLabel: {
    fontFamily:    Fonts.subheading,             // Orbitron_700Bold
    fontSize:      FontSize.base,               // 16px
    color:         NeuralColors.textBlack,      // #000000
    letterSpacing: 2,
  },
  sectionCount: {
    fontFamily:    Fonts.mono,
    fontSize:      FontSize.xs,
    color:         NeuralColors.mediumBox,      // #707070
    letterSpacing: 1,
  },
  hint: {
    fontFamily:    Fonts.mono,
    fontSize:      FontSize.xs,
    color:         NeuralColors.mediumBox,      // #707070
    letterSpacing: 1,
    textAlign:     'center',
    marginTop:     Spacing.xs,
  },
});
