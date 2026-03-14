import React, { useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Dimensions,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import {
  Settings,
  Flame,
  Clock,
  Brain,
  Trophy,
  Shield,
  Target,
  Medal,
  GraduationCap,
  Swords,
  Crown,
  Lock,
} from 'lucide-react-native';
import Colors from '@/constants/colors';
import { useUser } from '@/providers/UserProvider';
import { useSessions } from '@/providers/SessionProvider';
import { useTechniques } from '@/providers/TechniqueProvider';
import { BADGE_DEFINITIONS } from '@/constants/badges';
import { getBeltColor, formatMinutes } from '@/utils/helpers';
import { Badge } from '@/types';

const SCREEN_WIDTH = Dimensions.get('window').width;
// 40 = 20px horizontal padding × 2, 24 = two 12px gaps between 3 columns
const BADGE_ITEM_WIDTH = (SCREEN_WIDTH - 40 - 24) / 3;

const ICON_MAP: Record<string, React.ComponentType<{ color: string; size: number }>> = {
  swords: Swords,
  flame: Flame,
  trophy: Trophy,
  library: Brain,
  'graduation-cap': GraduationCap,
  rat: Target,
  target: Target,
  medal: Medal,
  shield: Shield,
  brain: Brain,
};

export default function ProfileScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { user } = useUser();
  const { publishedSessions, streak, totalMatTime } = useSessions();
  const { techniques, reviewSessions } = useTechniques();

  const badges = useMemo((): Badge[] => {
    const submissionWins = publishedSessions.reduce(
      (acc, s) => acc + s.sparringRounds.filter((r) => r.result === 'win').length,
      0
    );
    const competitionSessions = publishedSessions.filter((s) => s.type === 'competition').length;

    return BADGE_DEFINITIONS.map((def) => {
      let earned = false;
      switch (def.id) {
        case 'first_roll':
          earned = publishedSessions.length >= 1;
          break;
        case 'week_warrior':
          earned = streak >= 7;
          break;
        case 'monthly_grind':
          earned = streak >= 30;
          break;
        case 'technique_collector':
          earned = techniques.length >= 25;
          break;
        case 'the_professor':
          earned = techniques.length >= 100;
          break;
        case 'mat_rat':
          earned = publishedSessions.length >= 50;
          break;
        case 'submission_artist':
          earned = submissionWins >= 10;
          break;
        case 'competition_ready':
          earned = competitionSessions >= 1;
          break;
        case 'black_belt_mind':
          earned = reviewSessions.length >= 30;
          break;
        default:
          earned = false;
      }
      return { ...def, earned };
    });
  }, [publishedSessions, streak, techniques, reviewSessions]);

  const earnedCount = badges.filter((b) => b.earned).length;

  const sessionsByMonth = useMemo(() => {
    const months: Record<string, number> = {};
    publishedSessions.forEach((s) => {
      const month = s.date.substring(0, 7);
      months[month] = (months[month] || 0) + 1;
    });
    return months;
  }, [publishedSessions]);

  const giCount = publishedSessions.filter((s) => s.type === 'gi').length;
  const nogiCount = publishedSessions.filter((s) => s.type === 'nogi').length;
  const total = giCount + nogiCount || 1;

  const wins = publishedSessions.reduce(
    (acc, s) => acc + s.sparringRounds.filter((r) => r.result === 'win').length,
    0
  );
  const losses = publishedSessions.reduce(
    (acc, s) => acc + s.sparringRounds.filter((r) => r.result === 'loss').length,
    0
  );
  const draws = publishedSessions.reduce(
    (acc, s) => acc + s.sparringRounds.filter((r) => r.result === 'draw').length,
    0
  );

  const stripeIndicators = Array.from({ length: 4 }, (_, i) => i < user.stripes);

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        <View style={styles.header}>
          <Text style={styles.headerTitle}>Profile</Text>
          <TouchableOpacity style={styles.settingsBtn} onPress={() => router.push('/settings')}>
            <Settings color={Colors.gray300} size={22} />
          </TouchableOpacity>
        </View>

        <View style={styles.profileCard}>
          <View style={[styles.avatar, { backgroundColor: getBeltColor(user.belt) }]}>
            <Text style={[styles.avatarText, user.belt === 'white' && { color: Colors.navy }]}>
              {(user.username || 'A').charAt(0).toUpperCase()}
            </Text>
          </View>
          <Text style={styles.username}>{user.username || 'Athlete'}</Text>
          <View style={styles.beltInfo}>
            <View style={[styles.beltBar, { backgroundColor: getBeltColor(user.belt) }]}>
              {stripeIndicators.map((filled, i) => (
                <View
                  key={i}
                  style={[styles.stripe, filled ? styles.stripeFilled : styles.stripeEmpty]}
                />
              ))}
            </View>
            <Text style={styles.beltLabel}>
              {user.belt?.charAt(0).toUpperCase()}{user.belt?.slice(1)} Belt
            </Text>
          </View>
          {user.gym ? <Text style={styles.gymText}>{user.gym}</Text> : null}
        </View>

        <View style={styles.quickStats}>
          <View style={styles.quickStat}>
            <Flame color={Colors.gold} size={20} />
            <Text style={styles.quickStatNumber}>{streak}</Text>
            <Text style={styles.quickStatLabel}>Streak</Text>
          </View>
          <View style={styles.divider} />
          <View style={styles.quickStat}>
            <Clock color={Colors.gold} size={20} />
            <Text style={styles.quickStatNumber}>{formatMinutes(totalMatTime)}</Text>
            <Text style={styles.quickStatLabel}>Mat Time</Text>
          </View>
          <View style={styles.divider} />
          <View style={styles.quickStat}>
            <Brain color={Colors.gold} size={20} />
            <Text style={styles.quickStatNumber}>{techniques.length}</Text>
            <Text style={styles.quickStatLabel}>Techniques</Text>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Training Record</Text>
          <View style={styles.recordRow}>
            <View style={[styles.recordItem, { backgroundColor: '#1a3a2a' }]}>
              <Text style={[styles.recordNumber, { color: Colors.success }]}>{wins}</Text>
              <Text style={styles.recordLabel}>Wins</Text>
            </View>
            <View style={[styles.recordItem, { backgroundColor: '#3a1a1a' }]}>
              <Text style={[styles.recordNumber, { color: Colors.error }]}>{losses}</Text>
              <Text style={styles.recordLabel}>Losses</Text>
            </View>
            <View style={[styles.recordItem, { backgroundColor: '#2a2a1a' }]}>
              <Text style={[styles.recordNumber, { color: Colors.warning }]}>{draws}</Text>
              <Text style={styles.recordLabel}>Draws</Text>
            </View>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Gi vs No-Gi</Text>
          <View style={styles.splitBar}>
            <View
              style={[styles.splitGi, { flex: giCount || 1 }]}
            />
            <View
              style={[styles.splitNogi, { flex: nogiCount || 1 }]}
            />
          </View>
          <View style={styles.splitLabels}>
            <View style={styles.splitLabelRow}>
              <View style={[styles.splitDot, { backgroundColor: Colors.gold }]} />
              <Text style={styles.splitLabelText}>
                Gi {Math.round((giCount / total) * 100)}%
              </Text>
            </View>
            <View style={styles.splitLabelRow}>
              <View style={[styles.splitDot, { backgroundColor: Colors.info }]} />
              <Text style={styles.splitLabelText}>
                No-Gi {Math.round((nogiCount / total) * 100)}%
              </Text>
            </View>
          </View>
        </View>

        <View style={styles.proCard}>
          <View style={styles.proTop}>
            <View style={styles.proIconWrap}>
              <Crown color={Colors.navy} size={20} />
            </View>
            <View style={styles.proTitleGroup}>
              <Text style={styles.proTitle}>MatIQ Pro</Text>
              <Text style={styles.proSub}>Unlock your full potential</Text>
            </View>
            <View style={styles.comingSoonBadge}>
              <Text style={styles.comingSoonText}>Coming Soon</Text>
            </View>
          </View>
          <View style={styles.proFeatures}>
            {[
              'Unlimited session history & export',
              'Advanced analytics & insights',
              'Cloud backup & sync',
              'Custom belt time goals',
              'Priority support',
            ].map((feature) => (
              <View key={feature} style={styles.proFeatureRow}>
                <Lock color={Colors.gray500} size={13} />
                <Text style={styles.proFeatureText}>{feature}</Text>
              </View>
            ))}
          </View>
        </View>

        <View style={styles.section}>
          <View style={styles.badgeHeader}>
            <Text style={styles.sectionTitle}>Badges</Text>
            <Text style={styles.badgeCount}>
              {earnedCount}/{badges.length}
            </Text>
          </View>
          <View style={styles.badgeGrid}>
            {badges.map((badge) => {
              const IconComp = ICON_MAP[badge.icon] || Trophy;
              return (
                <View
                  key={badge.id}
                  style={[styles.badgeItem, !badge.earned && styles.badgeItemLocked]}
                >
                  <View
                    style={[
                      styles.badgeIcon,
                      badge.earned
                        ? { backgroundColor: Colors.gold }
                        : { backgroundColor: Colors.navyLight },
                    ]}
                  >
                    <IconComp
                      color={badge.earned ? Colors.navy : Colors.gray500}
                      size={22}
                    />
                  </View>
                  <Text
                    style={[styles.badgeName, !badge.earned && styles.badgeNameLocked]}
                    numberOfLines={1}
                  >
                    {badge.name}
                  </Text>
                  <Text style={styles.badgeReq} numberOfLines={1}>
                    {badge.requirement}
                  </Text>
                </View>
              );
            })}
          </View>
        </View>

        {Object.keys(sessionsByMonth).length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Monthly Activity</Text>
            {Object.entries(sessionsByMonth)
              .sort(([a], [b]) => b.localeCompare(a))
              .slice(0, 6)
              .map(([month, count]) => (
                <View key={month} style={styles.monthRow}>
                  <Text style={styles.monthLabel}>{month}</Text>
                  <View style={styles.monthBarBg}>
                    <View
                      style={[
                        styles.monthBarFill,
                        {
                          width: `${Math.min(
                            (count / Math.max(...Object.values(sessionsByMonth))) * 100,
                            100
                          )}%`,
                        },
                      ]}
                    />
                  </View>
                  <Text style={styles.monthCount}>{count}</Text>
                </View>
              ))}
          </View>
        )}

        <View style={{ height: insets.bottom + 80 }} />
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
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: 12,
    marginBottom: 20,
  },
  headerTitle: {
    color: Colors.offWhite,
    fontSize: 28,
    fontWeight: '700' as const,
  },
  settingsBtn: {
    padding: 8,
  },
  profileCard: {
    alignItems: 'center',
    marginBottom: 24,
  },
  avatar: {
    width: 80,
    height: 80,
    borderRadius: 40,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  avatarText: {
    color: Colors.offWhite,
    fontSize: 32,
    fontWeight: '800' as const,
  },
  username: {
    color: Colors.offWhite,
    fontSize: 22,
    fontWeight: '700' as const,
    marginBottom: 8,
  },
  beltInfo: {
    alignItems: 'center',
    gap: 6,
  },
  beltBar: {
    flexDirection: 'row',
    width: 100,
    height: 12,
    borderRadius: 6,
    alignItems: 'center',
    justifyContent: 'flex-end',
    paddingRight: 6,
    gap: 3,
  },
  stripe: {
    width: 3,
    height: 8,
    borderRadius: 1,
  },
  stripeFilled: {
    backgroundColor: Colors.offWhite,
  },
  stripeEmpty: {
    backgroundColor: 'rgba(255,255,255,0.2)',
  },
  beltLabel: {
    color: Colors.gray300,
    fontSize: 14,
    fontWeight: '600' as const,
  },
  gymText: {
    color: Colors.gray400,
    fontSize: 13,
    marginTop: 4,
  },
  quickStats: {
    flexDirection: 'row',
    backgroundColor: Colors.card,
    borderRadius: 16,
    padding: 20,
    marginBottom: 24,
    borderWidth: 1,
    borderColor: Colors.cardBorder,
  },
  quickStat: {
    flex: 1,
    alignItems: 'center',
    gap: 6,
  },
  quickStatNumber: {
    color: Colors.offWhite,
    fontSize: 20,
    fontWeight: '800' as const,
  },
  quickStatLabel: {
    color: Colors.gray400,
    fontSize: 11,
    fontWeight: '600' as const,
    textTransform: 'uppercase' as const,
    letterSpacing: 0.5,
  },
  divider: {
    width: 1,
    backgroundColor: Colors.cardBorder,
    marginVertical: 4,
  },
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    color: Colors.offWhite,
    fontSize: 18,
    fontWeight: '700' as const,
    marginBottom: 14,
  },
  recordRow: {
    flexDirection: 'row',
    gap: 10,
  },
  recordItem: {
    flex: 1,
    borderRadius: 14,
    padding: 16,
    alignItems: 'center',
    gap: 4,
  },
  recordNumber: {
    fontSize: 28,
    fontWeight: '800' as const,
  },
  recordLabel: {
    color: Colors.gray300,
    fontSize: 12,
    fontWeight: '600' as const,
  },
  splitBar: {
    flexDirection: 'row',
    height: 10,
    borderRadius: 5,
    overflow: 'hidden',
    marginBottom: 10,
  },
  splitGi: {
    backgroundColor: Colors.gold,
  },
  splitNogi: {
    backgroundColor: Colors.info,
  },
  splitLabels: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 24,
  },
  splitLabelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  splitDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  splitLabelText: {
    color: Colors.gray300,
    fontSize: 13,
  },
  badgeHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 14,
  },
  badgeCount: {
    color: Colors.gold,
    fontSize: 14,
    fontWeight: '700' as const,
  },
  badgeGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  badgeItem: {
    width: BADGE_ITEM_WIDTH,
    alignItems: 'center',
    gap: 6,
  },
  badgeItemLocked: {
    opacity: 0.4,
  },
  badgeIcon: {
    width: 52,
    height: 52,
    borderRadius: 26,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badgeName: {
    color: Colors.offWhite,
    fontSize: 12,
    fontWeight: '600' as const,
    textAlign: 'center' as const,
  },
  badgeNameLocked: {
    color: Colors.gray500,
  },
  badgeReq: {
    color: Colors.gray500,
    fontSize: 10,
    textAlign: 'center' as const,
  },
  monthRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 10,
  },
  monthLabel: {
    color: Colors.gray400,
    fontSize: 13,
    width: 60,
    fontWeight: '500' as const,
  },
  monthBarBg: {
    flex: 1,
    height: 8,
    backgroundColor: Colors.navyLight,
    borderRadius: 4,
    overflow: 'hidden',
  },
  monthBarFill: {
    height: '100%',
    backgroundColor: Colors.gold,
    borderRadius: 4,
  },
  monthCount: {
    color: Colors.offWhite,
    fontSize: 13,
    fontWeight: '700' as const,
    width: 30,
    textAlign: 'right' as const,
  },
  proCard: {
    backgroundColor: Colors.navyLight,
    borderRadius: 16,
    padding: 18,
    marginBottom: 24,
    borderWidth: 1,
    borderColor: 'rgba(244,196,48,0.35)',
  },
  proTop: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 16,
  },
  proIconWrap: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: Colors.gold,
    alignItems: 'center',
    justifyContent: 'center',
  },
  proTitleGroup: {
    flex: 1,
    gap: 2,
  },
  proTitle: {
    color: Colors.offWhite,
    fontSize: 17,
    fontWeight: '800' as const,
  },
  proSub: {
    color: Colors.gray400,
    fontSize: 12,
  },
  comingSoonBadge: {
    backgroundColor: 'rgba(244,196,48,0.15)',
    borderWidth: 1,
    borderColor: 'rgba(244,196,48,0.4)',
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  comingSoonText: {
    color: Colors.gold,
    fontSize: 11,
    fontWeight: '700' as const,
  },
  proFeatures: {
    gap: 10,
  },
  proFeatureRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  proFeatureText: {
    color: Colors.gray400,
    fontSize: 14,
  },
});
