import React from 'react';
import { Image, StyleSheet, Text, View } from 'react-native';

import { NeuralColors, Fonts, FontSize, Spacing, Border } from '@/constants/theme';
import { LeaderEntry } from '@/data/mockData';

interface LeaderGridProps {
  entries: LeaderEntry[];
  maxShown?: number;
}

// Rank highlight colors — strict 7 palette
const RANK_COLORS = [
  NeuralColors.bluePrimary,   // #0F88E1 — rank 1
  NeuralColors.blueSecondary, // #509AD2 — rank 2
  NeuralColors.darkBox,       // #363636 — rank 3
];

export function LeaderGrid({ entries, maxShown = 5 }: LeaderGridProps) {
  const shown = entries.slice(0, maxShown);

  return (
    <View style={styles.container}>
      {/* Column headers — dark box (#363636) */}
      <View style={styles.headerRow}>
        <Text style={[styles.colHead, { width: 36 }]}>RNK</Text>
        <View style={styles.avatarPlaceholder} />
        <Text style={[styles.colHead, { flex: 1 }]}>HANDLE</Text>
        <Text style={[styles.colHead, { width: 64, textAlign: 'right' }]}>SCORE</Text>
        <Text style={[styles.colHead, { width: 48, textAlign: 'right' }]}>STK</Text>
      </View>

      {shown.map((entry, idx) => (
        <LeaderRow
          key={entry.rank}
          entry={entry}
          rankColor={RANK_COLORS[idx] ?? NeuralColors.mediumBox}
          isTop3={idx < 3}
        />
      ))}
    </View>
  );
}

function LeaderRow({
  entry,
  rankColor,
  isTop3,
}: {
  entry: LeaderEntry;
  rankColor: string;
  isTop3: boolean;
}) {
  return (
    <View style={[styles.row, isTop3 && styles.rowHighlight]}>
      <Text style={[styles.rank, { color: rankColor, width: 36 }]}>
        {String(entry.rank).padStart(2, '0')}.
      </Text>

      <Image
        source={{ uri: `https://i.pravatar.cc/28?u=${entry.avatarSeed}` }}
        style={styles.avatar}
      />

      <Text style={[styles.handle, { flex: 1 }]} numberOfLines={1}>
        {entry.handle}
      </Text>

      <Text style={[styles.score, { width: 64, textAlign: 'right' }]}>
        {entry.score.toFixed(1)}%
      </Text>

      <Text style={[styles.streak, { width: 48, textAlign: 'right' }]}>
        🔥{entry.streak}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    borderWidth: Border.normal,                   // 2px
    borderColor: NeuralColors.bluePrimary,        // #0F88E1
  },
  headerRow: {
    flexDirection:     'row',
    alignItems:        'center',
    paddingHorizontal: Spacing.md,
    paddingVertical:   Spacing.sm,
    backgroundColor:   NeuralColors.darkBox,      // #363636 — dark header (BOX 7)
    gap:               Spacing.sm,
  },
  colHead: {
    fontFamily:    Fonts.mono,
    fontSize:      FontSize.xs,
    color:         NeuralColors.lightText,        // #E8E8E8 on dark
    letterSpacing: 1,
  },
  avatarPlaceholder: { width: 28 },
  row: {
    flexDirection:     'row',
    alignItems:        'center',
    paddingHorizontal: Spacing.md,
    paddingVertical:   Spacing.sm,
    borderTopWidth:    Border.thin,
    borderTopColor:    NeuralColors.mediumBox,    // #707070 row divider
    backgroundColor:   NeuralColors.mainBg,       // #E8E8E8
    gap:               Spacing.sm,
  },
  rowHighlight: {
    backgroundColor: NeuralColors.lightBox,       // #D9D9D9 top-3 highlight
  },
  rank: {
    fontFamily:    Fonts.monoBold,
    fontSize:      FontSize.sm,
    fontWeight:    '700',
    letterSpacing: 1,
  },
  avatar: {
    width:        28,
    height:       28,
    borderRadius: 0,                             // no curves
    borderWidth:  Border.thin,
    borderColor:  NeuralColors.mediumBox,        // #707070
  },
  handle: {
    fontFamily:    Fonts.mono,
    fontSize:      FontSize.sm,
    color:         NeuralColors.textBlack,       // #000000
    fontWeight:    '600',
    letterSpacing: 1,
  },
  score: {
    fontFamily:    Fonts.monoBold,
    fontSize:      FontSize.sm,
    color:         NeuralColors.bluePrimary,     // #0F88E1
    fontWeight:    '700',
  },
  streak: {
    fontFamily: Fonts.mono,
    fontSize:   FontSize.xs,
    color:      NeuralColors.mediumBox,          // #707070
  },
});
