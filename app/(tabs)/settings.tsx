import React, { useState, useCallback } from 'react';
import {
  Alert,
  Dimensions,
  FlatList,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { QuestionModal } from '@/components/settings/QuestionModal';
import { ScanLine } from '@/components/quiz/ScanLine';
import { useSettingsStore } from '@/stores/settingsStore';
import { useThemeStore } from '@/stores/themeStore';
import { Question } from '@/data/questions';
import { Fonts, FontSize, Spacing, Border } from '@/constants/theme';

const { height: SCREEN_HEIGHT } = Dimensions.get('window');

export default function SettingsScreen() {
  const { questions, timerSeconds, addQuestion, updateQuestion, deleteQuestion, setTimer } =
    useSettingsStore();
  const { colors } = useThemeStore();

  const [modalVisible, setModalVisible] = useState(false);
  const [editingQuestion, setEditingQuestion] = useState<Question | null>(null);

  const totalMinutes = Math.floor(timerSeconds / 60);
  const totalSecs = timerSeconds % 60;

  const handleAddQuestion = useCallback(
    (q: Omit<Question, 'id'>) => {
      addQuestion(q);
    },
    [addQuestion]
  );

  const handleUpdateQuestion = useCallback(
    (q: Omit<Question, 'id'>) => {
      if (editingQuestion) {
        updateQuestion(editingQuestion.id, q);
      }
    },
    [editingQuestion, updateQuestion]
  );

  const handleDelete = useCallback(
    (id: number, questionText: string) => {
      Alert.alert(
        'DELETE QUESTION',
        `Remove "${questionText.slice(0, 40)}..."?`,
        [
          { text: 'Cancel', style: 'cancel' },
          {
            text: 'DELETE',
            style: 'destructive',
            onPress: () => deleteQuestion(id),
          },
        ]
      );
    },
    [deleteQuestion]
  );

  const openAdd = () => {
    setEditingQuestion(null);
    setModalVisible(true);
  };

  const openEdit = (q: Question) => {
    setEditingQuestion(q);
    setModalVisible(true);
  };

  const adjustMinutes = (delta: number) => {
    const newMinutes = Math.max(0, Math.min(30, totalMinutes + delta));
    setTimer(newMinutes * 60 + totalSecs);
  };

  const adjustSeconds = (delta: number) => {
    const newSecs = Math.max(0, Math.min(59, totalSecs + delta));
    const newTotal = totalMinutes * 60 + newSecs;
    if (newTotal < 30) return; // minimum 30s
    setTimer(newTotal);
  };

  const renderQuestion = ({ item, index }: { item: Question; index: number }) => (
    <View
      style={[
        styles.questionRow,
        {
          borderColor: colors.borderMuted,
          backgroundColor: colors.panel,
          borderBottomColor: colors.borderMuted,
        },
      ]}>
      {/* Index + text */}
      <View style={styles.questionMeta}>
        <Text style={[styles.questionIndex, { color: colors.accent }]}>
          [{(index + 1).toString().padStart(2, '0')}]
        </Text>
        <Text
          style={[styles.questionText, { color: colors.text }]}
          numberOfLines={2}
          ellipsizeMode="tail">
          {item.question}
        </Text>
      </View>

      {/* Type badge */}
      <Text style={[styles.typeBadge, { color: colors.textMuted }]}>
        {item.type.toUpperCase()}
      </Text>

      {/* Actions */}
      <View style={styles.rowActions}>
        <TouchableOpacity
          onPress={() => openEdit(item)}
          style={[styles.rowBtn, { borderColor: colors.accent }]}>
          <Text style={[styles.rowBtnText, { color: colors.accent }]}>EDIT</Text>
        </TouchableOpacity>
        <TouchableOpacity
          onPress={() => handleDelete(item.id, item.question)}
          style={[styles.rowBtn, { borderColor: colors.danger }]}>
          <Text style={[styles.rowBtnText, { color: colors.danger }]}>DEL</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.background }]} edges={['top', 'bottom']}>
      <ScanLine color={colors.scanLine} height={SCREEN_HEIGHT} />

      {/* Header */}
      <View style={[styles.header, { backgroundColor: colors.panel, borderBottomColor: colors.accent }]}>
        <Text style={[styles.headerTitle, { color: colors.accent }]}>
          {'[SETTINGS]'}
        </Text>
        <Text style={[styles.headerSub, { color: colors.textMuted }]}>
          {'QUIZ CONFIGURATION'}
        </Text>
      </View>

      <FlatList
        data={questions}
        keyExtractor={(item) => item.id.toString()}
        renderItem={renderQuestion}
        showsVerticalScrollIndicator={false}
        ListHeaderComponent={
          <>
            {/* Timer section */}
            <View style={[styles.section, { borderColor: colors.borderMuted }]}>
              <Text style={[styles.sectionLabel, { color: colors.textMuted }]}>
                {'── TIMER CONFIGURATION ──────────────────'}
              </Text>

              <View style={styles.timerRow}>
                {/* Minutes */}
                <View style={styles.timerUnit}>
                  <Text style={[styles.timerUnitLabel, { color: colors.textMuted }]}>MIN</Text>
                  <View style={styles.timerControls}>
                    <TouchableOpacity
                      onPress={() => adjustMinutes(1)}
                      style={[styles.timerBtn, { borderColor: colors.accent }]}>
                      <Text style={[styles.timerBtnText, { color: colors.accent }]}>+</Text>
                    </TouchableOpacity>
                    <Text style={[styles.timerValue, { color: colors.text }]}>
                      {totalMinutes.toString().padStart(2, '0')}
                    </Text>
                    <TouchableOpacity
                      onPress={() => adjustMinutes(-1)}
                      disabled={totalMinutes === 0}
                      style={[
                        styles.timerBtn,
                        { borderColor: colors.borderMuted, opacity: totalMinutes === 0 ? 0.4 : 1 },
                      ]}>
                      <Text style={[styles.timerBtnText, { color: colors.textMuted }]}>−</Text>
                    </TouchableOpacity>
                  </View>
                </View>

                <Text style={[styles.timerColon, { color: colors.accent }]}>:</Text>

                {/* Seconds */}
                <View style={styles.timerUnit}>
                  <Text style={[styles.timerUnitLabel, { color: colors.textMuted }]}>SEC</Text>
                  <View style={styles.timerControls}>
                    <TouchableOpacity
                      onPress={() => adjustSeconds(10)}
                      style={[styles.timerBtn, { borderColor: colors.accent }]}>
                      <Text style={[styles.timerBtnText, { color: colors.accent }]}>+</Text>
                    </TouchableOpacity>
                    <Text style={[styles.timerValue, { color: colors.text }]}>
                      {totalSecs.toString().padStart(2, '0')}
                    </Text>
                    <TouchableOpacity
                      onPress={() => adjustSeconds(-10)}
                      style={[styles.timerBtn, { borderColor: colors.borderMuted }]}>
                      <Text style={[styles.timerBtnText, { color: colors.textMuted }]}>−</Text>
                    </TouchableOpacity>
                  </View>
                </View>
              </View>

              <Text style={[styles.timerHint, { color: colors.textMuted }]}>
                {`TOTAL: ${totalMinutes.toString().padStart(2, '0')}:${totalSecs.toString().padStart(2, '0')} (min 00:30 / max 30:00)`}
              </Text>
            </View>

            {/* Questions section header */}
            <View style={[styles.sectionHeader, { borderColor: colors.borderMuted, backgroundColor: colors.panel }]}>
              <Text style={[styles.sectionHeaderText, { color: colors.text }]}>
                {`QUIZ ITEMS [${questions.length}]`}
              </Text>
              <TouchableOpacity
                onPress={openAdd}
                style={[styles.addBtn, { backgroundColor: colors.accent }]}>
                <Text style={[styles.addBtnText, { color: colors.panelDark }]}>
                  {'[+] ADD'}
                </Text>
              </TouchableOpacity>
            </View>
          </>
        }
        ListEmptyComponent={
          <View style={[styles.emptyList, { borderColor: colors.borderMuted }]}>
            <Text style={[styles.emptyText, { color: colors.textMuted }]}>
              {'// No questions yet. Tap [+] ADD to create one.'}
            </Text>
          </View>
        }
        contentContainerStyle={styles.listContent}
      />

      {/* Question Modal */}
      <QuestionModal
        visible={modalVisible}
        onClose={() => setModalVisible(false)}
        onSave={editingQuestion ? handleUpdateQuestion : handleAddQuestion}
        initial={editingQuestion}
        colors={colors}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  header: {
    paddingHorizontal: Spacing.md,
    paddingVertical: 12,
    borderBottomWidth: Border.normal,
  },
  headerTitle: {
    fontFamily: Fonts.subheading,
    fontSize: FontSize.sm,
    fontWeight: '700',
    letterSpacing: 3,
  },
  headerSub: {
    fontFamily: Fonts.mono,
    fontSize: FontSize.xs,
    letterSpacing: 2,
    marginTop: 2,
  },
  listContent: {
    paddingBottom: 80,
  },
  section: {
    padding: Spacing.md,
    borderBottomWidth: Border.thin,
    gap: Spacing.sm,
  },
  sectionLabel: {
    fontFamily: Fonts.mono,
    fontSize: FontSize.xs,
    letterSpacing: 1,
  },
  timerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.md,
  },
  timerUnit: {
    alignItems: 'center',
    gap: Spacing.xs,
  },
  timerUnitLabel: {
    fontFamily: Fonts.mono,
    fontSize: FontSize.xs,
    letterSpacing: 2,
  },
  timerControls: {
    alignItems: 'center',
    gap: Spacing.xs,
  },
  timerBtn: {
    width: 40,
    height: 32,
    borderWidth: Border.normal,
    alignItems: 'center',
    justifyContent: 'center',
  },
  timerBtnText: {
    fontFamily: Fonts.monoBold,
    fontSize: FontSize.base,
    fontWeight: '700',
  },
  timerValue: {
    fontFamily: Fonts.heading,
    fontSize: 36,
    fontWeight: '900',
    letterSpacing: 2,
  },
  timerColon: {
    fontFamily: Fonts.heading,
    fontSize: 36,
    fontWeight: '900',
    marginTop: 24,
  },
  timerHint: {
    fontFamily: Fonts.mono,
    fontSize: FontSize.xs,
    letterSpacing: 1,
    textAlign: 'center',
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.md,
    paddingVertical: 12,
    borderBottomWidth: Border.normal,
  },
  sectionHeaderText: {
    fontFamily: Fonts.monoBold,
    fontSize: FontSize.sm,
    fontWeight: '700',
    letterSpacing: 2,
  },
  addBtn: {
    paddingVertical: 8,
    paddingHorizontal: 14,
  },
  addBtnText: {
    fontFamily: Fonts.monoBold,
    fontSize: FontSize.xs,
    fontWeight: '700',
    letterSpacing: 1,
  },
  questionRow: {
    paddingHorizontal: Spacing.md,
    paddingVertical: 12,
    borderBottomWidth: Border.thin,
    gap: Spacing.xs,
  },
  questionMeta: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: Spacing.sm,
  },
  questionIndex: {
    fontFamily: Fonts.monoBold,
    fontSize: FontSize.sm,
    fontWeight: '700',
    letterSpacing: 1,
    minWidth: 36,
  },
  questionText: {
    fontFamily: Fonts.mono,
    fontSize: FontSize.sm,
    flex: 1,
    lineHeight: 18,
  },
  typeBadge: {
    fontFamily: Fonts.mono,
    fontSize: FontSize.xs,
    letterSpacing: 1,
    marginLeft: 44,
  },
  rowActions: {
    flexDirection: 'row',
    gap: Spacing.sm,
    marginLeft: 44,
  },
  rowBtn: {
    borderWidth: Border.normal,
    paddingVertical: 6,
    paddingHorizontal: 10,
  },
  rowBtnText: {
    fontFamily: Fonts.monoBold,
    fontSize: FontSize.xs,
    fontWeight: '700',
    letterSpacing: 1,
  },
  emptyList: {
    margin: Spacing.md,
    borderWidth: Border.thin,
    padding: Spacing.md,
  },
  emptyText: {
    fontFamily: Fonts.mono,
    fontSize: FontSize.sm,
    letterSpacing: 1,
    textAlign: 'center',
  },
});
