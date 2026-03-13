import React, { useState, useEffect } from 'react';
import {
  Alert,
  KeyboardAvoidingView,
  Modal,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';

import { Question, QuestionType } from '@/data/questions';
import { ThemeColorSet, Fonts, FontSize, Spacing, Border } from '@/constants/theme';

interface QuestionModalProps {
  visible: boolean;
  onClose: () => void;
  onSave: (q: Omit<Question, 'id'>) => void;
  initial?: Question | null;
  colors: ThemeColorSet;
}

const OPTION_KEYS = ['A', 'B', 'C', 'D'];

function ModalInput({
  label,
  value,
  onChangeText,
  multiline,
  colors,
}: {
  label: string;
  value: string;
  onChangeText: (t: string) => void;
  multiline?: boolean;
  colors: ThemeColorSet;
}) {
  return (
    <View style={styles.fieldGroup}>
      <Text style={[styles.fieldLabel, { color: colors.textMuted }]}>{label}</Text>
      <TextInput
        value={value}
        onChangeText={onChangeText}
        multiline={multiline}
        numberOfLines={multiline ? 3 : 1}
        style={[
          styles.input,
          {
            borderColor: colors.borderMuted,
            color: colors.text,
            backgroundColor: colors.panel,
            fontFamily: Fonts.mono,
          },
          multiline && { height: 72, textAlignVertical: 'top' },
        ]}
        placeholderTextColor={colors.textMuted}
        placeholder={multiline ? 'Enter question...' : 'Enter option text...'}
      />
    </View>
  );
}

export function QuestionModal({
  visible,
  onClose,
  onSave,
  initial,
  colors,
}: QuestionModalProps) {
  const [questionText, setQuestionText] = useState('');
  const [options, setOptions] = useState<Record<string, string>>({ A: '', B: '', C: '', D: '' });
  const [correctKey, setCorrectKey] = useState('A');

  useEffect(() => {
    if (visible) {
      if (initial) {
        setQuestionText(initial.question);
        // Normalize to 4 keys
        const norm: Record<string, string> = { A: '', B: '', C: '', D: '' };
        OPTION_KEYS.forEach((k) => {
          norm[k] = initial.choices[k] ?? '';
        });
        setOptions(norm);
        const ans = Array.isArray(initial.answer) ? initial.answer[0] : initial.answer;
        setCorrectKey(ans || 'A');
      } else {
        setQuestionText('');
        setOptions({ A: '', B: '', C: '', D: '' });
        setCorrectKey('A');
      }
    }
  }, [visible, initial]);

  const handleSave = () => {
    if (!questionText.trim()) {
      Alert.alert('VALIDATION ERROR', 'Question text cannot be empty.');
      return;
    }
    const filledOptions = OPTION_KEYS.filter((k) => options[k].trim());
    if (filledOptions.length < 2) {
      Alert.alert('VALIDATION ERROR', 'At least 2 options are required.');
      return;
    }
    const choices: Record<string, string> = {};
    filledOptions.forEach((k) => (choices[k] = options[k].trim()));
    if (!choices[correctKey]) {
      Alert.alert('VALIDATION ERROR', 'Correct answer must be a filled option.');
      return;
    }
    onSave({
      type: 'multiple' as QuestionType,
      question: questionText.trim(),
      choices,
      answer: correctKey,
    });
    onClose();
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent
      onRequestClose={onClose}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.overlay}>
        <ScrollView
          contentContainerStyle={[
            styles.sheet,
            { backgroundColor: colors.panel, borderColor: colors.accent },
          ]}
          keyboardShouldPersistTaps="handled">
          {/* Header */}
          <View style={[styles.modalHeader, { borderBottomColor: colors.accent }]}>
            <Text style={[styles.modalTitle, { color: colors.accent }]}>
              {initial ? `[EDIT QUESTION #${initial.id}]` : '[ADD NEW QUESTION]'}
            </Text>
            <TouchableOpacity onPress={onClose} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
              <Text style={[styles.closeBtn, { color: colors.textMuted }]}>✕</Text>
            </TouchableOpacity>
          </View>

          {/* Question text */}
          <ModalInput
            label="QUESTION:"
            value={questionText}
            onChangeText={setQuestionText}
            multiline
            colors={colors}
          />

          {/* Options */}
          <Text style={[styles.sectionLabel, { color: colors.textMuted }]}>
            OPTIONS: (tap ✓ to mark correct)
          </Text>
          {OPTION_KEYS.map((k) => (
            <View key={k} style={styles.optionRow}>
              <View style={styles.optionLeft}>
                <ModalInput
                  label={`OPTION ${k}:`}
                  value={options[k]}
                  onChangeText={(t) => setOptions((prev) => ({ ...prev, [k]: t }))}
                  colors={colors}
                />
              </View>
              <TouchableOpacity
                onPress={() => setCorrectKey(k)}
                style={[
                  styles.correctBtn,
                  {
                    borderColor: correctKey === k ? colors.accent : colors.borderMuted,
                    backgroundColor: correctKey === k ? colors.accent : 'transparent',
                  },
                ]}>
                <Text
                  style={[
                    styles.correctBtnText,
                    { color: correctKey === k ? colors.textOnDark : colors.textMuted },
                  ]}>
                  ✓
                </Text>
              </TouchableOpacity>
            </View>
          ))}

          {/* Action buttons */}
          <View style={styles.actions}>
            <TouchableOpacity
              onPress={handleSave}
              style={[styles.actionBtn, { backgroundColor: colors.accent }]}>
              <Text style={[styles.actionBtnText, { color: colors.panelDark }]}>
                [SAVE]
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={onClose}
              style={[styles.actionBtn, { borderColor: colors.borderMuted, borderWidth: Border.normal }]}>
              <Text style={[styles.actionBtnText, { color: colors.textMuted }]}>
                [CANCEL]
              </Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.6)',
    justifyContent: 'flex-end',
  },
  sheet: {
    borderWidth: Border.normal,
    borderBottomWidth: 0,
    paddingBottom: 48,
    borderTopLeftRadius: 0,
    borderTopRightRadius: 0,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: Spacing.md,
    borderBottomWidth: Border.normal,
    marginBottom: Spacing.sm,
  },
  modalTitle: {
    fontFamily: Fonts.monoBold,
    fontSize: FontSize.sm,
    letterSpacing: 1,
    fontWeight: '700',
  },
  closeBtn: {
    fontFamily: Fonts.mono,
    fontSize: FontSize.base,
  },
  fieldGroup: {
    paddingHorizontal: Spacing.md,
    marginBottom: Spacing.sm,
  },
  fieldLabel: {
    fontFamily: Fonts.mono,
    fontSize: FontSize.xs,
    letterSpacing: 1,
    marginBottom: 4,
  },
  input: {
    borderWidth: Border.normal,
    paddingHorizontal: 12,
    paddingVertical: 8,
    fontSize: FontSize.md,
    lineHeight: 20,
  },
  sectionLabel: {
    fontFamily: Fonts.mono,
    fontSize: FontSize.xs,
    letterSpacing: 1,
    marginHorizontal: Spacing.md,
    marginBottom: 4,
    marginTop: Spacing.sm,
  },
  optionRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 8,
    paddingRight: Spacing.md,
  },
  optionLeft: {
    flex: 1,
  },
  correctBtn: {
    width: 40,
    height: 40,
    borderWidth: Border.normal,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.sm,
  },
  correctBtnText: {
    fontFamily: Fonts.monoBold,
    fontSize: FontSize.base,
    fontWeight: '700',
  },
  actions: {
    flexDirection: 'row',
    gap: Spacing.sm,
    paddingHorizontal: Spacing.md,
    marginTop: Spacing.md,
  },
  actionBtn: {
    flex: 1,
    height: 48,
    alignItems: 'center',
    justifyContent: 'center',
  },
  actionBtnText: {
    fontFamily: Fonts.monoBold,
    fontSize: FontSize.sm,
    fontWeight: '700',
    letterSpacing: 2,
  },
});
