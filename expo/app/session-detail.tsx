import React, { useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { useLocalSearchParams, useRouter, Stack } from 'expo-router';
import { Trash2, Clock, Calendar, Zap } from 'lucide-react-native';
import Colors from '@/constants/colors';
import { useSessions } from '@/providers/SessionProvider';
import { MOODS, POSITIONS } from '@/constants/positions';
import { formatDateFull, formatMinutes, getSessionTypeLabel } from '@/utils/helpers';

export default function SessionDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { sessions, deleteSession } = useSessions();

  const session = useMemo(
    () => sessions.find((s) => s.id === id),
    [sessions, id]
  );

  const handleDelete = () => {
    Alert.alert('Delete Session', 'Are you sure you want to delete this session?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: () => {
          if (id) deleteSession(id);
          router.back();
        },
      },
    ]);
  };

  if (!session) {
    return (
      <View style={styles.container}>
        <Stack.Screen options={{ title: 'Session' }} />
        <View style={styles.emptyState}>
          <Text style={styles.emptyText}>Session not found</Text>
        </View>
      </View>
    );
  }

  const getPositionLabel = (pos: string) =>
    POSITIONS.find((p) => p.value === pos)?.label || pos;

  return (
    <View style={styles.container}>
      <Stack.Screen
        options={{
          title: getSessionTypeLabel(session.type),
          headerRight: () => (
            <TouchableOpacity onPress={handleDelete} style={{ padding: 8 }}>
              <Trash2 color={Colors.error} size={20} />
            </TouchableOpacity>
          ),
        }}
      />
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        <View style={styles.topCard}>
          <View style={styles.typeBadge}>
            <Text style={styles.typeBadgeText}>
              {getSessionTypeLabel(session.type)}
            </Text>
          </View>
          {session.isDraft && (
            <View style={styles.draftBadge}>
              <Text style={styles.draftBadgeText}>DRAFT</Text>
            </View>
          )}
        </View>

        <View style={styles.metaRow}>
          <View style={styles.metaItem}>
            <Calendar color={Colors.gold} size={18} />
            <Text style={styles.metaText}>{formatDateFull(session.date)}</Text>
          </View>
          <View style={styles.metaItem}>
            <Clock color={Colors.gold} size={18} />
            <Text style={styles.metaText}>{formatMinutes(session.duration)}</Text>
          </View>
          <View style={styles.metaItem}>
            <Zap color={Colors.gold} size={18} />
            <Text style={styles.metaText}>
              Energy: {MOODS[session.mood - 1] || '🙂'}
            </Text>
          </View>
        </View>

        {session.instructor ? (
          <View style={styles.section}>
            <Text style={styles.sectionLabel}>Instructor</Text>
            <Text style={styles.sectionValue}>{session.instructor}</Text>
          </View>
        ) : null}

        {session.partners.length > 0 ? (
          <View style={styles.section}>
            <Text style={styles.sectionLabel}>Training Partners</Text>
            <View style={styles.tagRow}>
              {session.partners.map((p) => (
                <View key={p} style={styles.partnerTag}>
                  <Text style={styles.partnerTagText}>{p}</Text>
                </View>
              ))}
            </View>
          </View>
        ) : null}

        {session.techniques.length > 0 ? (
          <View style={styles.section}>
            <Text style={styles.sectionLabel}>Techniques</Text>
            <View style={styles.tagRow}>
              {session.techniques.map((t) => (
                <View key={t} style={styles.techTag}>
                  <Text style={styles.techTagText}>{t}</Text>
                </View>
              ))}
            </View>
          </View>
        ) : null}

        {session.positions.length > 0 ? (
          <View style={styles.section}>
            <Text style={styles.sectionLabel}>Positions</Text>
            <View style={styles.tagRow}>
              {session.positions.map((p) => (
                <View key={p} style={styles.posTag}>
                  <Text style={styles.posTagText}>{getPositionLabel(p)}</Text>
                </View>
              ))}
            </View>
          </View>
        ) : null}

        {session.sparringRounds.length > 0 ? (
          <View style={styles.section}>
            <Text style={styles.sectionLabel}>
              Sparring ({session.sparringRounds.length} rounds)
            </Text>
            {session.sparringRounds.map((round, i) => (
              <View key={round.id} style={styles.roundCard}>
                <Text style={styles.roundLabel}>Round {i + 1}</Text>
                <View
                  style={[
                    styles.resultBadge,
                    round.result === 'win' && { backgroundColor: '#1a3a2a' },
                    round.result === 'loss' && { backgroundColor: '#3a1a1a' },
                    round.result === 'draw' && { backgroundColor: '#2a2a1a' },
                  ]}
                >
                  <Text
                    style={[
                      styles.resultText,
                      round.result === 'win' && { color: Colors.success },
                      round.result === 'loss' && { color: Colors.error },
                      round.result === 'draw' && { color: Colors.warning },
                    ]}
                  >
                    {round.result.toUpperCase()}
                  </Text>
                </View>
              </View>
            ))}
          </View>
        ) : null}

        {session.notes ? (
          <View style={styles.section}>
            <Text style={styles.sectionLabel}>Notes</Text>
            <View style={styles.notesCard}>
              <Text style={styles.notesText}>{session.notes}</Text>
            </View>
          </View>
        ) : null}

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
  topCard: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 20,
  },
  typeBadge: {
    backgroundColor: Colors.gold,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
  },
  typeBadgeText: {
    color: Colors.navy,
    fontSize: 14,
    fontWeight: '700' as const,
  },
  draftBadge: {
    backgroundColor: Colors.navyLight,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: Colors.warning,
  },
  draftBadgeText: {
    color: Colors.warning,
    fontSize: 12,
    fontWeight: '700' as const,
    letterSpacing: 1,
  },
  metaRow: {
    backgroundColor: Colors.card,
    borderRadius: 14,
    padding: 16,
    gap: 12,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: Colors.cardBorder,
  },
  metaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  metaText: {
    color: Colors.offWhite,
    fontSize: 15,
    fontWeight: '500' as const,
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
  sectionValue: {
    color: Colors.offWhite,
    fontSize: 16,
  },
  tagRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  partnerTag: {
    backgroundColor: Colors.navyLight,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
  },
  partnerTagText: {
    color: Colors.offWhite,
    fontSize: 14,
  },
  techTag: {
    backgroundColor: Colors.gold,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
  },
  techTagText: {
    color: Colors.navy,
    fontSize: 14,
    fontWeight: '600' as const,
  },
  posTag: {
    backgroundColor: Colors.navyLight,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: Colors.cardBorder,
  },
  posTagText: {
    color: Colors.gray200,
    fontSize: 14,
  },
  roundCard: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: Colors.card,
    borderRadius: 12,
    padding: 14,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: Colors.cardBorder,
  },
  roundLabel: {
    color: Colors.gray300,
    fontSize: 14,
    fontWeight: '600' as const,
  },
  resultBadge: {
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 8,
  },
  resultText: {
    fontSize: 12,
    fontWeight: '700' as const,
    letterSpacing: 0.5,
  },
  notesCard: {
    backgroundColor: Colors.card,
    borderRadius: 14,
    padding: 16,
    borderWidth: 1,
    borderColor: Colors.cardBorder,
  },
  notesText: {
    color: Colors.offWhite,
    fontSize: 15,
    lineHeight: 22,
  },
});
