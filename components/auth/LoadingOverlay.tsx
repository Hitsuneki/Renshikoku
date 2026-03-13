import React, { useEffect, useState } from 'react';
import {
  Dimensions,
  Modal,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
} from 'react-native-reanimated';

import { ScanLine } from '@/components/quiz/ScanLine';
import { Fonts, FontSize, Border, Spacing } from '@/constants/theme';

const { height: SCREEN_H } = Dimensions.get('window');

const STAGES = [
  'AUTHENTICATING...',
  'VALIDATING CREDENTIALS...',
  'ESTABLISHING SESSION...',
] as const;

function buildBar(pct: number): string {
  const filled = Math.floor(pct / 10);
  const empty  = 10 - filled;
  return '▓'.repeat(filled) + '░'.repeat(empty);
}

interface LoadingOverlayProps {
  visible:    boolean;
  onComplete: () => void;
}

export function LoadingOverlay({ visible, onComplete }: LoadingOverlayProps) {
  const [stageIdx, setStageIdx]     = useState(0);
  const [displayPct, setDisplayPct] = useState(0);
  const barAnim                      = useSharedValue(0);

  useEffect(() => {
    if (!visible) {
      setStageIdx(0);
      setDisplayPct(0);
      barAnim.value = 0;
      return;
    }

    // Animate progress bar
    barAnim.value = withTiming(1, { duration: 1500 });

    // Stage cycling
    const stageT = setInterval(() => {
      setStageIdx((prev) => Math.min(prev + 1, STAGES.length - 1));
    }, 500);

    // Numeric display
    let p = 0;
    const displayT = setInterval(() => {
      p += 4;
      if (p >= 100) {
        clearInterval(displayT);
        setDisplayPct(100);
        setTimeout(() => onComplete(), 150);
        return;
      }
      setDisplayPct(p);
    }, 60);

    return () => {
      clearInterval(stageT);
      clearInterval(displayT);
    };
  }, [visible]);

  const barStyle = useAnimatedStyle(() => ({
    width: `${barAnim.value * 100}%` as any,
  }));

  return (
    <Modal visible={visible} transparent animationType="fade">
      <View style={styles.overlay}>
        <ScanLine color="#14b8a6" height={SCREEN_H} />
        <View style={styles.panel}>
          <Text style={styles.title}>{'[PROCESSING REQUEST]'}</Text>
          <Text style={styles.divider}>{'─────────────────────────'}</Text>

          <Text style={styles.stageText}>{STAGES[stageIdx]}</Text>

          {/* Progress track */}
          <View style={styles.progressTrack}>
            <Animated.View style={[styles.progressFill, barStyle]} />
          </View>

          <Text style={styles.barText}>
            {buildBar(displayPct)} {displayPct}%
          </Text>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex:            1,
    backgroundColor: 'rgba(250,250,250,0.96)',
    alignItems:      'center',
    justifyContent:  'center',
  },
  panel: {
    width:           '80%',
    borderWidth:     Border.normal,
    borderColor:     '#14b8a6',
    backgroundColor: '#f5f5f5',
    padding:         Spacing.md,
    alignItems:      'center',
    gap:             Spacing.sm,
  },
  title: {
    fontFamily:    Fonts.subheading,
    fontSize:      FontSize.sm,
    fontWeight:    '700',
    color:         '#14b8a6',
    letterSpacing: 2,
  },
  divider: {
    fontFamily: Fonts.mono,
    fontSize:   FontSize.xs,
    color:      '#e5e5e5',
  },
  stageText: {
    fontFamily:    Fonts.mono,
    fontSize:      FontSize.sm,
    color:         '#171717',
    letterSpacing: 1,
    textAlign:     'center',
  },
  progressTrack: {
    width:           '100%',
    height:          4,
    backgroundColor: '#e5e5e5',
    marginTop:       8,
  },
  progressFill: {
    height:          4,
    backgroundColor: '#14b8a6',
  },
  barText: {
    fontFamily:    Fonts.mono,
    fontSize:      FontSize.xs,
    color:         '#737373',
    letterSpacing: 1,
  },
});
