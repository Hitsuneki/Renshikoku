import React, { useEffect } from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSequence,
  withTiming,
} from 'react-native-reanimated';

import { Fonts, FontSize, Spacing, Border } from '@/constants/theme';
import { Question } from '@/data/questions';
import { ThemeColorSet } from '@/constants/theme';

interface QuizCardProps {
  question: Question;
  selectedAnswer: string | string[] | undefined;
  onSelect: (key: string) => void;
  readonly?: boolean;
  colors: ThemeColorSet;
}

function OptionRow({
  optKey,
  value,
  selected,
  onSelect,
  readonly,
  colors,
}: {
  optKey: string;
  value: string;
  selected: boolean;
  onSelect: () => void;
  readonly?: boolean;
  colors: ThemeColorSet;
}) {
  const checkScale = useSharedValue(0);
  const checkOpacity = useSharedValue(0);

  useEffect(() => {
    if (selected) {
      checkScale.value = withSequence(
        withTiming(1.3, { duration: 100 }),
        withTiming(1.0, { duration: 100 })
      );
      checkOpacity.value = withTiming(1, { duration: 150 });
    } else {
      checkScale.value = withTiming(0, { duration: 80 });
      checkOpacity.value = withTiming(0, { duration: 80 });
    }
  }, [selected]);

  const checkStyle = useAnimatedStyle(() => ({
    transform: [{ scale: checkScale.value }],
    opacity: checkOpacity.value,
  }));

  return (
    <TouchableOpacity
      onPress={readonly ? undefined : onSelect}
      activeOpacity={readonly ? 1 : 0.75}
      style={[
        styles.option,
        {
          borderColor: selected ? colors.accent : colors.borderMuted,
          backgroundColor: selected ? colors.panel : colors.background,
        },
      ]}>
      {/* Key badge */}
      <View
        style={[
          styles.keyBadge,
          {
            borderColor: selected ? colors.accent : colors.borderMuted,
            backgroundColor: selected ? colors.accent : colors.background,
          },
        ]}>
        <Text
          style={[
            styles.keyText,
            { color: selected ? colors.textOnDark : colors.textMuted },
          ]}>
          {optKey}
        </Text>
      </View>

      {/* Option text */}
      <Text
        style={[
          styles.optionText,
          { color: selected ? colors.text : colors.textMuted },
        ]}>
        {value}
      </Text>

      {/* Animated checkmark */}
      <Animated.Text style={[styles.check, { color: colors.accent }, checkStyle]}>
        ✓
      </Animated.Text>
    </TouchableOpacity>
  );
}

export function QuizCard({
  question,
  selectedAnswer,
  onSelect,
  readonly = false,
  colors,
}: QuizCardProps) {
  const isSelected = (key: string) => {
    if (Array.isArray(selectedAnswer)) return selectedAnswer.includes(key);
    return selectedAnswer === key;
  };

  return (
    <View style={styles.container}>
      {/* Type tag */}
      <Text style={[styles.typeTag, { color: colors.accent }]}>
        [{question.type.toUpperCase()}]
      </Text>

      {/* Question */}
      <Text style={[styles.questionText, { color: colors.text }]}>
        {question.question}
      </Text>

      {/* Checkbox hint */}
      {question.type === 'checkbox' && (
        <Text style={[styles.hint, { color: colors.textMuted }]}>
          {'// Select all that apply'}
        </Text>
      )}

      {/* Options */}
      <View style={styles.options}>
        {Object.entries(question.choices).map(([key, value]) => (
          <OptionRow
            key={key}
            optKey={key}
            value={value}
            selected={isSelected(key)}
            onSelect={() => onSelect(key)}
            readonly={readonly}
            colors={colors}
          />
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: Spacing.md,
    paddingTop: Spacing.md,
    paddingBottom: Spacing.sm,
  },
  typeTag: {
    fontFamily: Fonts.mono,
    fontSize: FontSize.xs,
    letterSpacing: 2,
    marginBottom: Spacing.sm,
  },
  questionText: {
    fontFamily: Fonts.subheading,
    fontSize: 18,
    fontWeight: '700',
    letterSpacing: 1,
    lineHeight: 26,
    marginBottom: Spacing.md,
  },
  hint: {
    fontFamily: Fonts.mono,
    fontSize: FontSize.xs,
    letterSpacing: 1,
    marginBottom: Spacing.sm,
  },
  options: {
    gap: Spacing.sm,
  },
  option: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: Border.normal,
    paddingVertical: 12,
    paddingHorizontal: Spacing.md,
    gap: Spacing.sm,
  },
  keyBadge: {
    width: 28,
    height: 28,
    borderWidth: Border.normal,
    alignItems: 'center',
    justifyContent: 'center',
  },
  keyText: {
    fontFamily: Fonts.monoBold,
    fontSize: FontSize.sm,
    fontWeight: '700',
  },
  optionText: {
    fontFamily: Fonts.mono,
    fontSize: FontSize.md,
    flex: 1,
    lineHeight: 20,
  },
  check: {
    fontFamily: Fonts.monoBold,
    fontSize: FontSize.base,
    fontWeight: '700',
    width: 20,
    textAlign: 'center',
  },
});
