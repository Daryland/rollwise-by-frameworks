import React, { useRef, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Animated,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Plus, Flame, Brain, ChevronRight } from 'lucide-react-native';
import Colors from '@/constants/colors';
import { useUser } from '@/providers/UserProvider';
import { useSessions } from '@/providers/SessionProvider';
import { useTechniques } from '@/providers/TechniqueProvider';
import { formatDate, getSessionTypeLabel, formatMinutes, getBeltColor } from '@/utils/helpers';
import { BELT_MAT_TIME_GOALS, MOODS } from '@/constants/positions';

export default function HomeScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { user } = useUser();
  const { streak, recentSessions, totalMatTime, publishedSessions } = useSessions();
  const { techniques } = useTechniques();
  const streakAnim = useRef(new Animated.Value(0)).current;
  const fadeAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (!user.onboardingComplete) {
      router.replace('/onboarding');
    }
  }, [user.onboardingComplete, router]);

  useEffect(() => {
    Animated.parallel([
      Animated.spring(streakAnim, {
        toValue: 1,
        tension: 40,
        friction: 7,
        useNativeDriver: true,
      }),
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 600,
        useNativeDriver: true,
      }),
    ]).start();
  }, [streakAnim, fadeAnim]);

  const today = new Date().toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
  });

  const beltGoal = BELT_MAT_TIME_GOALS[user.belt] || 6000;
  const beltProgress = Math.min(totalMatTime / beltGoal, 1);

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        <Animated.View style={[styles.header, { opacity: fadeAnim }]}>
          <View>
            <Text style={styles.dateText}>{today}</Text>
            <Text style={styles.greeting}>
              Hey, {user.username || 'Athlete'}
            </Text>
          </View>
          <View style={[styles.beltBadge, { backgroundColor: getBeltColor(user.belt) }]}>
            <Text style={[styles.beltText, user.belt === 'white' && { color: Colors.navy }]}>
              {user.belt?.toUpperCase()}
            </Text>
          </View>
        </Animated.View>

        <TouchableOpacity
          style={styles.logButton}
          onPress={() => router.push('/log')}
          activeOpacity={0.85}
          testID="quick-add-session"
        >
          <View style={styles.logButtonInner}>
            <View style={styles.logButtonIcon}>
              <Plus color={Colors.navy} size={28} strokeWidth={3} />
            </View>
            <View>
              <Text style={styles.logButtonTitle}>Log Session</Text>
              <Text style={styles.logButtonSub}>Record your training</Text>
            </View>
          </View>
          <ChevronRight color={Colors.gold} size={24} />
        </TouchableOpacity>

        <View style={styles.statsRow}>
          <Animated.View
            style={[
              styles.statCard,
              styles.streakCard,
              {
                transform: [
                  {
                    scale: streakAnim.interpolate({
                      inputRange: [0, 1],
                      outputRange: [0.8, 1],
                    }),
                  },
                ],
              },
            ]}
          >
            <Flame color={Colors.gold} size={28} />
            <Text style={styles.statNumber}>{streak}</Text>
            <Text style={styles.statLabel}>Day Streak</Text>
          </Animated.View>

          <View style={styles.statCard}>
            <Text style={styles.statEmoji}>🥋</Text>
            <Text style={styles.statNumber}>{publishedSessions.length}</Text>
            <Text style={styles.statLabel}>Sessions</Text>
          </View>

          <View style={styles.statCard}>
            <Brain color={Colors.gold} size={28} />
            <Text style={styles.statNumber}>{techniques.length}</Text>
            <Text style={styles.statLabel}>Techniques</Text>
          </View>
        </View>

        <View style={styles.beltProgressSection}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Belt Progress</Text>
            <Text style={styles.sectionSub}>
              {formatMinutes(totalMatTime)} / {formatMinutes(beltGoal)}
            </Text>
          </View>
          <View style={styles.progressBarBg}>
            <View
              style={[
                styles.progressBarFill,
                { width: `${Math.max(beltProgress * 100, 2)}%` },
              ]}
            />
          </View>
          <Text style={styles.progressText}>
            {Math.round(beltProgress * 100)}% toward next belt
          </Text>
        </View>

        <TouchableOpacity
          style={styles.reviewButton}
          onPress={() => router.push('/(tabs)/techniques')}
          activeOpacity={0.85}
          testID="review-mode-btn"
        >
          <Brain color={Colors.navy} size={22} />
          <Text style={styles.reviewButtonText}>Review Mode</Text>
          <Text style={styles.reviewButtonSub}>
            {techniques.length > 0
              ? `${techniques.length} techniques ready`
              : 'Add techniques to start'}
          </Text>
        </TouchableOpacity>

        {recentSessions.length > 0 && (
          <View style={styles.recentSection}>
            <Text style={styles.sectionTitle}>Recent Sessions</Text>
            {recentSessions.map((session) => (
              <TouchableOpacity
                key={session.id}
                style={styles.sessionCard}
                onPress={() => router.push(`/session-detail?id=${session.id}`)}
                activeOpacity={0.8}
              >
                <View style={styles.sessionCardLeft}>
                  <View style={styles.sessionTypeBadge}>
                    <Text style={styles.sessionTypeText}>
                      {getSessionTypeLabel(session.type)}
                    </Text>
                  </View>
                  <Text style={styles.sessionDate}>{formatDate(session.date)}</Text>
                </View>
                <View style={styles.sessionCardRight}>
                  <Text style={styles.sessionDuration}>
                    {formatMinutes(session.duration)}
                  </Text>
                  <Text style={styles.sessionMood}>
                    {MOODS[session.mood - 1] || '🙂'}
                  </Text>
                </View>
              </TouchableOpacity>
            ))}
          </View>
        )}

        {recentSessions.length === 0 && (
          <View style={styles.emptyState}>
            <Text style={styles.emptyEmoji}>🥋</Text>
            <Text style={styles.emptyTitle}>No sessions yet</Text>
            <Text style={styles.emptyText}>The mat is waiting. Log your first roll.</Text>
          </View>
        )}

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
    paddingBottom: 20,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 12,
    marginBottom: 24,
  },
  dateText: {
    color: Colors.gray300,
    fontSize: 14,
    fontWeight: '500' as const,
  },
  greeting: {
    color: Colors.offWhite,
    fontSize: 28,
    fontWeight: '700' as const,
    marginTop: 4,
  },
  beltBadge: {
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 20,
  },
  beltText: {
    color: Colors.offWhite,
    fontSize: 12,
    fontWeight: '700' as const,
    letterSpacing: 1,
  },
  logButton: {
    backgroundColor: Colors.card,
    borderRadius: 16,
    padding: 20,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 20,
    borderWidth: 1,
    borderColor: Colors.gold,
  },
  logButtonInner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
  logButtonIcon: {
    width: 48,
    height: 48,
    borderRadius: 14,
    backgroundColor: Colors.gold,
    alignItems: 'center',
    justifyContent: 'center',
  },
  logButtonTitle: {
    color: Colors.offWhite,
    fontSize: 18,
    fontWeight: '700' as const,
  },
  logButtonSub: {
    color: Colors.gray300,
    fontSize: 13,
    marginTop: 2,
  },
  statsRow: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 20,
  },
  statCard: {
    flex: 1,
    backgroundColor: Colors.card,
    borderRadius: 14,
    padding: 16,
    alignItems: 'center',
    gap: 6,
    borderWidth: 1,
    borderColor: Colors.cardBorder,
  },
  streakCard: {
    borderColor: Colors.gold,
    borderWidth: 1,
  },
  statEmoji: {
    fontSize: 26,
  },
  statNumber: {
    color: Colors.offWhite,
    fontSize: 24,
    fontWeight: '800' as const,
  },
  statLabel: {
    color: Colors.gray300,
    fontSize: 11,
    fontWeight: '600' as const,
    textTransform: 'uppercase' as const,
    letterSpacing: 0.5,
  },
  beltProgressSection: {
    backgroundColor: Colors.card,
    borderRadius: 14,
    padding: 18,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: Colors.cardBorder,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  sectionTitle: {
    color: Colors.offWhite,
    fontSize: 17,
    fontWeight: '700' as const,
  },
  sectionSub: {
    color: Colors.gray300,
    fontSize: 13,
  },
  progressBarBg: {
    height: 8,
    backgroundColor: Colors.navyLight,
    borderRadius: 4,
    overflow: 'hidden',
  },
  progressBarFill: {
    height: '100%',
    backgroundColor: Colors.gold,
    borderRadius: 4,
  },
  progressText: {
    color: Colors.gray300,
    fontSize: 12,
    marginTop: 8,
    textAlign: 'center' as const,
  },
  reviewButton: {
    backgroundColor: Colors.gold,
    borderRadius: 14,
    padding: 18,
    alignItems: 'center',
    marginBottom: 24,
    gap: 4,
  },
  reviewButtonText: {
    color: Colors.navy,
    fontSize: 17,
    fontWeight: '700' as const,
  },
  reviewButtonSub: {
    color: Colors.navyLight,
    fontSize: 13,
  },
  recentSection: {
    gap: 12,
  },
  sessionCard: {
    backgroundColor: Colors.card,
    borderRadius: 14,
    padding: 16,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Colors.cardBorder,
  },
  sessionCardLeft: {
    gap: 6,
  },
  sessionTypeBadge: {
    backgroundColor: Colors.navyLight,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
    alignSelf: 'flex-start' as const,
  },
  sessionTypeText: {
    color: Colors.gold,
    fontSize: 12,
    fontWeight: '600' as const,
  },
  sessionDate: {
    color: Colors.gray300,
    fontSize: 13,
  },
  sessionCardRight: {
    alignItems: 'flex-end' as const,
    gap: 4,
  },
  sessionDuration: {
    color: Colors.offWhite,
    fontSize: 16,
    fontWeight: '700' as const,
  },
  sessionMood: {
    fontSize: 20,
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: 48,
    gap: 8,
  },
  emptyEmoji: {
    fontSize: 48,
    marginBottom: 8,
  },
  emptyTitle: {
    color: Colors.offWhite,
    fontSize: 20,
    fontWeight: '700' as const,
  },
  emptyText: {
    color: Colors.gray300,
    fontSize: 14,
    textAlign: 'center' as const,
  },
});
