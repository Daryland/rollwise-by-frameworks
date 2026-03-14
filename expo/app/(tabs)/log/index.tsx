import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Alert,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { X, Check, Plus, Minus, Trophy, Clock, ChevronDown } from 'lucide-react-native';
import * as Haptics from 'expo-haptics';
import Colors from '@/constants/colors';
import { useSessions } from '@/providers/SessionProvider';
import { useTechniques } from '@/providers/TechniqueProvider';
import { SESSION_TYPES, POSITIONS, MOODS } from '@/constants/positions';
import { SessionType, Position, SparringRound, SparringResult } from '@/types';
import { generateId, getToday } from '@/utils/helpers';

export default function LogSessionScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { addSession } = useSessions();
  const { addTechnique } = useTechniques();

  const [date, setDate] = useState(getToday());
  const [sessionType, setSessionType] = useState<SessionType>('gi');
  const [duration, setDuration] = useState('60');
  const [mood, setMood] = useState(3);
  const [notes, setNotes] = useState('');
  const [instructor, setInstructor] = useState('');
  const [partners, setPartners] = useState('');
  const [techniqueInput, setTechniqueInput] = useState('');
  const [techniqueTags, setTechniqueTags] = useState<string[]>([]);
  const [selectedPositions, setSelectedPositions] = useState<Position[]>([]);
  const [sparringRounds, setSparringRounds] = useState<SparringRound[]>([]);
  const [showPositions, setShowPositions] = useState(false);

  const addTechniqueTag = useCallback(() => {
    const trimmed = techniqueInput.trim();
    if (trimmed && !techniqueTags.includes(trimmed)) {
      setTechniqueTags((prev) => [...prev, trimmed]);
      setTechniqueInput('');
      void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
  }, [techniqueInput, techniqueTags]);

  const removeTechniqueTag = useCallback((tag: string) => {
    setTechniqueTags((prev) => prev.filter((t) => t !== tag));
  }, []);

  const togglePosition = useCallback((pos: Position) => {
    setSelectedPositions((prev) =>
      prev.includes(pos) ? prev.filter((p) => p !== pos) : [...prev, pos]
    );
    void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
  }, []);

  const addSparringRound = useCallback(() => {
    setSparringRounds((prev) => [
      ...prev,
      { id: generateId(), result: 'draw' as SparringResult },
    ]);
  }, []);

  const updateRoundResult = useCallback((id: string, result: SparringResult) => {
    setSparringRounds((prev) =>
      prev.map((r) => (r.id === id ? { ...r, result } : r))
    );
    void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
  }, []);

  const removeRound = useCallback((id: string) => {
    setSparringRounds((prev) => prev.filter((r) => r.id !== id));
  }, []);

  const handleSave = useCallback((isDraft: boolean) => {
    const dur = parseInt(duration, 10);
    if (!dur || dur <= 0) {
      Alert.alert('Invalid Duration', 'Please enter a valid duration in minutes.');
      return;
    }

    const session = addSession({
      date,
      type: sessionType,
      duration: dur,
      mood,
      notes,
      techniques: techniqueTags,
      positions: selectedPositions,
      sparringRounds,
      partners: partners.split(',').map((p) => p.trim()).filter(Boolean),
      instructor: instructor.trim(),
      isDraft,
    });

    techniqueTags.forEach((techName) => {
      addTechnique({
        name: techName,
        position: selectedPositions[0] || 'guard',
        type: 'other',
        sessionId: session.id,
      });
    });

    void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    router.back();
  }, [date, sessionType, duration, mood, notes, techniqueTags, selectedPositions, sparringRounds, partners, instructor, addSession, addTechnique, router]);

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.headerBtn}>
          <X color={Colors.gray300} size={24} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Log Session</Text>
        <TouchableOpacity
          onPress={() => handleSave(false)}
          style={styles.saveBtn}
          testID="save-session"
        >
          <Check color={Colors.navy} size={20} strokeWidth={3} />
          <Text style={styles.saveBtnText}>Save</Text>
        </TouchableOpacity>
      </View>

      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={{ flex: 1 }}
      >
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
        >
          <View style={styles.section}>
            <Text style={styles.label}>Date</Text>
            <TextInput
              style={styles.input}
              value={date}
              onChangeText={setDate}
              placeholder="YYYY-MM-DD"
              placeholderTextColor={Colors.gray400}
            />
          </View>

          <View style={styles.section}>
            <Text style={styles.label}>Session Type</Text>
            <View style={styles.typeGrid}>
              {SESSION_TYPES.map((t) => (
                <TouchableOpacity
                  key={t.value}
                  style={[
                    styles.typeChip,
                    sessionType === t.value && styles.typeChipActive,
                  ]}
                  onPress={() => {
                    setSessionType(t.value);
                    void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                  }}
                >
                  <Text
                    style={[
                      styles.typeChipText,
                      sessionType === t.value && styles.typeChipTextActive,
                    ]}
                  >
                    {t.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          <View style={styles.section}>
            <Text style={styles.label}>Duration (minutes)</Text>
            <View style={styles.durationRow}>
              <TouchableOpacity
                style={styles.durationBtn}
                onPress={() => {
                  const val = Math.max(5, parseInt(duration || '0', 10) - 15);
                  setDuration(val.toString());
                  void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                }}
              >
                <Minus color={Colors.offWhite} size={20} />
              </TouchableOpacity>
              <View style={styles.durationDisplay}>
                <Clock color={Colors.gold} size={18} />
                <TextInput
                  style={styles.durationInput}
                  value={duration}
                  onChangeText={setDuration}
                  keyboardType="number-pad"
                  textAlign="center"
                />
                <Text style={styles.durationUnit}>min</Text>
              </View>
              <TouchableOpacity
                style={styles.durationBtn}
                onPress={() => {
                  const val = parseInt(duration || '0', 10) + 15;
                  setDuration(val.toString());
                  void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                }}
              >
                <Plus color={Colors.offWhite} size={20} />
              </TouchableOpacity>
            </View>
          </View>

          <View style={styles.section}>
            <Text style={styles.label}>Energy / Mood</Text>
            <View style={styles.moodRow}>
              {MOODS.map((emoji, i) => (
                <TouchableOpacity
                  key={i}
                  style={[styles.moodBtn, mood === i + 1 && styles.moodBtnActive]}
                  onPress={() => {
                    setMood(i + 1);
                    void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                  }}
                >
                  <Text style={styles.moodEmoji}>{emoji}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          <View style={styles.section}>
            <Text style={styles.label}>Instructor</Text>
            <TextInput
              style={styles.input}
              value={instructor}
              onChangeText={setInstructor}
              placeholder="e.g., Coach Silva"
              placeholderTextColor={Colors.gray400}
            />
          </View>

          <View style={styles.section}>
            <Text style={styles.label}>Training Partners</Text>
            <TextInput
              style={styles.input}
              value={partners}
              onChangeText={setPartners}
              placeholder="Comma-separated names"
              placeholderTextColor={Colors.gray400}
            />
          </View>

          <View style={styles.section}>
            <Text style={styles.label}>Techniques</Text>
            <View style={styles.tagInputRow}>
              <TextInput
                style={[styles.input, { flex: 1 }]}
                value={techniqueInput}
                onChangeText={setTechniqueInput}
                placeholder="e.g., Armbar from guard"
                placeholderTextColor={Colors.gray400}
                onSubmitEditing={addTechniqueTag}
                returnKeyType="done"
              />
              <TouchableOpacity style={styles.addTagBtn} onPress={addTechniqueTag}>
                <Plus color={Colors.navy} size={20} />
              </TouchableOpacity>
            </View>
            {techniqueTags.length > 0 && (
              <View style={styles.tagList}>
                {techniqueTags.map((tag) => (
                  <TouchableOpacity
                    key={tag}
                    style={styles.tag}
                    onPress={() => removeTechniqueTag(tag)}
                  >
                    <Text style={styles.tagText}>{tag}</Text>
                    <X color={Colors.navy} size={14} />
                  </TouchableOpacity>
                ))}
              </View>
            )}
          </View>

          <View style={styles.section}>
            <TouchableOpacity
              style={styles.expandHeader}
              onPress={() => setShowPositions(!showPositions)}
            >
              <Text style={styles.label}>Positions</Text>
              <ChevronDown
                color={Colors.gray300}
                size={20}
                style={showPositions ? { transform: [{ rotate: '180deg' }] } : undefined}
              />
            </TouchableOpacity>
            {showPositions && (
              <View style={styles.positionGrid}>
                {POSITIONS.map((pos) => (
                  <TouchableOpacity
                    key={pos.value}
                    style={[
                      styles.positionChip,
                      selectedPositions.includes(pos.value) && styles.positionChipActive,
                    ]}
                    onPress={() => togglePosition(pos.value)}
                  >
                    <Text
                      style={[
                        styles.positionChipText,
                        selectedPositions.includes(pos.value) &&
                          styles.positionChipTextActive,
                      ]}
                    >
                      {pos.label}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            )}
          </View>

          <View style={styles.section}>
            <View style={styles.sparringHeader}>
              <Text style={styles.label}>Sparring Rounds</Text>
              <TouchableOpacity style={styles.addRoundBtn} onPress={addSparringRound}>
                <Plus color={Colors.gold} size={16} />
                <Text style={styles.addRoundText}>Add Round</Text>
              </TouchableOpacity>
            </View>
            {sparringRounds.map((round, index) => (
              <View key={round.id} style={styles.roundRow}>
                <Text style={styles.roundLabel}>Round {index + 1}</Text>
                <View style={styles.roundBtns}>
                  {(['win', 'loss', 'draw'] as SparringResult[]).map((result) => (
                    <TouchableOpacity
                      key={result}
                      style={[
                        styles.resultBtn,
                        round.result === result && styles.resultBtnActive,
                        round.result === 'win' &&
                          result === 'win' && { backgroundColor: Colors.success },
                        round.result === 'loss' &&
                          result === 'loss' && { backgroundColor: Colors.error },
                      ]}
                      onPress={() => updateRoundResult(round.id, result)}
                    >
                      <Text
                        style={[
                          styles.resultBtnText,
                          round.result === result && styles.resultBtnTextActive,
                        ]}
                      >
                        {result.charAt(0).toUpperCase() + result.slice(1)}
                      </Text>
                    </TouchableOpacity>
                  ))}
                  <TouchableOpacity onPress={() => removeRound(round.id)}>
                    <X color={Colors.gray400} size={18} />
                  </TouchableOpacity>
                </View>
              </View>
            ))}
          </View>

          <View style={styles.section}>
            <Text style={styles.label}>Notes</Text>
            <TextInput
              style={[styles.input, styles.notesInput]}
              value={notes}
              onChangeText={setNotes}
              placeholder="What did you work on? Key takeaways..."
              placeholderTextColor={Colors.gray400}
              multiline
              textAlignVertical="top"
            />
          </View>

          <View style={styles.bottomActions}>
            <TouchableOpacity
              style={styles.draftBtn}
              onPress={() => handleSave(true)}
            >
              <Text style={styles.draftBtnText}>Save as Draft</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.publishBtn}
              onPress={() => handleSave(false)}
            >
              <Trophy color={Colors.navy} size={18} />
              <Text style={styles.publishBtnText}>Publish Session</Text>
            </TouchableOpacity>
          </View>

          <View style={{ height: insets.bottom + 80 }} />
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.navy,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: Colors.cardBorder,
  },
  headerBtn: {
    padding: 4,
  },
  headerTitle: {
    color: Colors.offWhite,
    fontSize: 18,
    fontWeight: '700' as const,
  },
  saveBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.gold,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    gap: 6,
  },
  saveBtnText: {
    color: Colors.navy,
    fontWeight: '700' as const,
    fontSize: 14,
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 16,
  },
  section: {
    marginBottom: 24,
  },
  label: {
    color: Colors.gray300,
    fontSize: 13,
    fontWeight: '600' as const,
    textTransform: 'uppercase' as const,
    letterSpacing: 0.8,
    marginBottom: 10,
  },
  input: {
    backgroundColor: Colors.card,
    borderRadius: 12,
    padding: 14,
    color: Colors.offWhite,
    fontSize: 16,
    borderWidth: 1,
    borderColor: Colors.cardBorder,
  },
  notesInput: {
    minHeight: 120,
    paddingTop: 14,
  },
  typeGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  typeChip: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 10,
    backgroundColor: Colors.card,
    borderWidth: 1,
    borderColor: Colors.cardBorder,
  },
  typeChipActive: {
    backgroundColor: Colors.gold,
    borderColor: Colors.gold,
  },
  typeChipText: {
    color: Colors.gray300,
    fontSize: 14,
    fontWeight: '600' as const,
  },
  typeChipTextActive: {
    color: Colors.navy,
  },
  durationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  durationBtn: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: Colors.card,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: Colors.cardBorder,
  },
  durationDisplay: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.card,
    borderRadius: 12,
    paddingVertical: 10,
    gap: 8,
    borderWidth: 1,
    borderColor: Colors.cardBorder,
  },
  durationInput: {
    color: Colors.offWhite,
    fontSize: 24,
    fontWeight: '800' as const,
    minWidth: 60,
  },
  durationUnit: {
    color: Colors.gray300,
    fontSize: 14,
  },
  moodRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 8,
  },
  moodBtn: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 12,
    borderRadius: 12,
    backgroundColor: Colors.card,
    borderWidth: 2,
    borderColor: Colors.cardBorder,
  },
  moodBtnActive: {
    borderColor: Colors.gold,
    backgroundColor: Colors.navyLight,
  },
  moodEmoji: {
    fontSize: 28,
  },
  tagInputRow: {
    flexDirection: 'row',
    gap: 10,
  },
  addTagBtn: {
    width: 48,
    alignSelf: 'stretch',
    borderRadius: 12,
    backgroundColor: Colors.gold,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tagList: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 10,
  },
  tag: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.gold,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    gap: 6,
  },
  tagText: {
    color: Colors.navy,
    fontSize: 13,
    fontWeight: '600' as const,
  },
  expandHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  positionGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  positionChip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 10,
    backgroundColor: Colors.card,
    borderWidth: 1,
    borderColor: Colors.cardBorder,
  },
  positionChipActive: {
    backgroundColor: Colors.navyLight,
    borderColor: Colors.gold,
  },
  positionChipText: {
    color: Colors.gray400,
    fontSize: 13,
    fontWeight: '600' as const,
  },
  positionChipTextActive: {
    color: Colors.gold,
  },
  sparringHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  addRoundBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  addRoundText: {
    color: Colors.gold,
    fontSize: 13,
    fontWeight: '600' as const,
  },
  roundRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: Colors.card,
    borderRadius: 12,
    padding: 12,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: Colors.cardBorder,
  },
  roundLabel: {
    color: Colors.gray300,
    fontSize: 14,
    fontWeight: '600' as const,
  },
  roundBtns: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  resultBtn: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
    backgroundColor: Colors.navyLight,
  },
  resultBtnActive: {
    backgroundColor: Colors.gold,
  },
  resultBtnText: {
    color: Colors.gray400,
    fontSize: 12,
    fontWeight: '600' as const,
  },
  resultBtnTextActive: {
    color: Colors.navy,
    fontWeight: '700' as const,
  },
  bottomActions: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 8,
  },
  draftBtn: {
    flex: 1,
    paddingVertical: 16,
    borderRadius: 14,
    backgroundColor: Colors.card,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Colors.cardBorder,
  },
  draftBtnText: {
    color: Colors.gray300,
    fontSize: 15,
    fontWeight: '600' as const,
  },
  publishBtn: {
    flex: 2,
    flexDirection: 'row',
    paddingVertical: 16,
    borderRadius: 14,
    backgroundColor: Colors.gold,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  publishBtnText: {
    color: Colors.navy,
    fontSize: 15,
    fontWeight: '700' as const,
  },
});
