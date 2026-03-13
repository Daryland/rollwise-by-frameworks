import React, { useState, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TextInput,
  TouchableOpacity,
} from 'react-native';
import { useLocalSearchParams, Stack } from 'expo-router';
import { Save, Clock, Hash, Calendar } from 'lucide-react-native';
import * as Haptics from 'expo-haptics';
import Colors from '@/constants/colors';
import { useTechniques } from '@/providers/TechniqueProvider';
import { POSITIONS, TECHNIQUE_TYPES } from '@/constants/positions';
import { formatDate } from '@/utils/helpers';

export default function TechniqueDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { techniques, updateTechnique } = useTechniques();

  const technique = useMemo(
    () => techniques.find((t) => t.id === id),
    [techniques, id]
  );

  const [notes, setNotes] = useState(technique?.notes || '');
  const [videoUrl, setVideoUrl] = useState(technique?.videoUrl || '');

  const handleSave = () => {
    if (id) {
      updateTechnique(id, { notes, videoUrl });
      void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    }
  };

  if (!technique) {
    return (
      <View style={styles.container}>
        <Stack.Screen options={{ title: 'Technique' }} />
        <View style={styles.emptyState}>
          <Text style={styles.emptyText}>Technique not found</Text>
        </View>
      </View>
    );
  }

  const posLabel = POSITIONS.find((p) => p.value === technique.position)?.label || technique.position;
  const typeLabel = TECHNIQUE_TYPES.find((t) => t.value === technique.type)?.label || technique.type;

  return (
    <View style={styles.container}>
      <Stack.Screen
        options={{
          title: technique.name,
          headerRight: () => (
            <TouchableOpacity onPress={handleSave} style={styles.saveBtn}>
              <Save color={Colors.gold} size={20} />
            </TouchableOpacity>
          ),
        }}
      />
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        <View style={styles.titleSection}>
          <Text style={styles.techName}>{technique.name}</Text>
          <View style={styles.badges}>
            <View style={styles.badge}>
              <Text style={styles.badgeText}>{posLabel}</Text>
            </View>
            <View style={[styles.badge, styles.badgeType]}>
              <Text style={styles.badgeTypeText}>{typeLabel}</Text>
            </View>
          </View>
        </View>

        <View style={styles.statsGrid}>
          <View style={styles.statCard}>
            <Hash color={Colors.gold} size={18} />
            <Text style={styles.statNumber}>{technique.timesLogged}</Text>
            <Text style={styles.statLabel}>Times Logged</Text>
          </View>
          <View style={styles.statCard}>
            <Calendar color={Colors.gold} size={18} />
            <Text style={styles.statNumber}>{formatDate(technique.firstLogged)}</Text>
            <Text style={styles.statLabel}>First Logged</Text>
          </View>
          <View style={styles.statCard}>
            <Clock color={Colors.gold} size={18} />
            <Text style={styles.statNumber}>{formatDate(technique.lastLogged)}</Text>
            <Text style={styles.statLabel}>Last Logged</Text>
          </View>
        </View>

        <View style={styles.recallSection}>
          <Text style={styles.sectionLabel}>Recall Score</Text>
          <View style={styles.recallBarBg}>
            <View
              style={[
                styles.recallBarFill,
                { width: `${technique.recallScore}%` },
                technique.recallScore > 70 && { backgroundColor: Colors.success },
                technique.recallScore < 40 && { backgroundColor: Colors.error },
              ]}
            />
          </View>
          <Text style={styles.recallText}>{technique.recallScore}%</Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionLabel}>Personal Notes</Text>
          <TextInput
            style={styles.notesInput}
            value={notes}
            onChangeText={setNotes}
            placeholder="Add key details, cues, or reminders..."
            placeholderTextColor={Colors.gray400}
            multiline
            textAlignVertical="top"
          />
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionLabel}>Video Link</Text>
          <TextInput
            style={styles.input}
            value={videoUrl}
            onChangeText={setVideoUrl}
            placeholder="YouTube or video URL"
            placeholderTextColor={Colors.gray400}
            autoCapitalize="none"
            keyboardType="url"
          />
        </View>

        <TouchableOpacity style={styles.saveButton} onPress={handleSave}>
          <Save color={Colors.navy} size={18} />
          <Text style={styles.saveButtonText}>Save Changes</Text>
        </TouchableOpacity>

        <View style={{ height: 40 }} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.navy,
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingTop: 16,
  },
  emptyState: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyText: {
    color: Colors.gray300,
    fontSize: 16,
  },
  saveBtn: {
    padding: 8,
  },
  titleSection: {
    marginBottom: 24,
  },
  techName: {
    color: Colors.offWhite,
    fontSize: 28,
    fontWeight: '700' as const,
    marginBottom: 12,
  },
  badges: {
    flexDirection: 'row',
    gap: 8,
  },
  badge: {
    backgroundColor: Colors.navyLight,
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: Colors.cardBorder,
  },
  badgeText: {
    color: Colors.gray200,
    fontSize: 13,
    fontWeight: '600' as const,
  },
  badgeType: {
    backgroundColor: Colors.gold,
    borderColor: Colors.gold,
  },
  badgeTypeText: {
    color: Colors.navy,
    fontSize: 13,
    fontWeight: '600' as const,
  },
  statsGrid: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 24,
  },
  statCard: {
    flex: 1,
    backgroundColor: Colors.card,
    borderRadius: 14,
    padding: 14,
    alignItems: 'center',
    gap: 6,
    borderWidth: 1,
    borderColor: Colors.cardBorder,
  },
  statNumber: {
    color: Colors.offWhite,
    fontSize: 14,
    fontWeight: '700' as const,
    textAlign: 'center' as const,
  },
  statLabel: {
    color: Colors.gray400,
    fontSize: 10,
    fontWeight: '600' as const,
    textTransform: 'uppercase' as const,
    textAlign: 'center' as const,
  },
  recallSection: {
    backgroundColor: Colors.card,
    borderRadius: 14,
    padding: 16,
    marginBottom: 24,
    borderWidth: 1,
    borderColor: Colors.cardBorder,
  },
  recallBarBg: {
    height: 10,
    backgroundColor: Colors.navyLight,
    borderRadius: 5,
    overflow: 'hidden',
    marginTop: 8,
  },
  recallBarFill: {
    height: '100%',
    backgroundColor: Colors.gold,
    borderRadius: 5,
  },
  recallText: {
    color: Colors.gray300,
    fontSize: 13,
    marginTop: 8,
    textAlign: 'center' as const,
  },
  section: {
    marginBottom: 20,
  },
  sectionLabel: {
    color: Colors.gray300,
    fontSize: 13,
    fontWeight: '600' as const,
    textTransform: 'uppercase' as const,
    letterSpacing: 0.8,
    marginBottom: 10,
  },
  notesInput: {
    backgroundColor: Colors.card,
    borderRadius: 14,
    padding: 16,
    color: Colors.offWhite,
    fontSize: 15,
    minHeight: 120,
    borderWidth: 1,
    borderColor: Colors.cardBorder,
  },
  input: {
    backgroundColor: Colors.card,
    borderRadius: 14,
    padding: 16,
    color: Colors.offWhite,
    fontSize: 15,
    borderWidth: 1,
    borderColor: Colors.cardBorder,
  },
  saveButton: {
    flexDirection: 'row',
    backgroundColor: Colors.gold,
    borderRadius: 14,
    padding: 16,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    marginTop: 8,
  },
  saveButtonText: {
    color: Colors.navy,
    fontSize: 16,
    fontWeight: '700' as const,
  },
});
