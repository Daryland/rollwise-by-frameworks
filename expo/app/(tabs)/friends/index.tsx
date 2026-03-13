import React, { useState, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Search, Flame, Calendar, Brain, Clock, Trophy } from 'lucide-react-native';
import Colors from '@/constants/colors';
import { Friend } from '@/types';
import { getBeltColor, formatMinutes } from '@/utils/helpers';

const MOCK_FRIENDS: Friend[] = [
  {
    id: '1',
    username: 'jiu_johnny',
    belt: 'blue',
    stripes: 3,
    streak: 12,
    totalSessions: 87,
    totalTechniques: 42,
    matTimeMinutes: 5220,
    lastActive: '2026-03-13',
    profilePhoto: '',
  },
  {
    id: '2',
    username: 'guard_queen',
    belt: 'purple',
    stripes: 1,
    streak: 28,
    totalSessions: 203,
    totalTechniques: 95,
    matTimeMinutes: 12180,
    lastActive: '2026-03-12',
    profilePhoto: '',
  },
  {
    id: '3',
    username: 'heel_hook_hero',
    belt: 'brown',
    stripes: 0,
    streak: 5,
    totalSessions: 312,
    totalTechniques: 128,
    matTimeMinutes: 18720,
    lastActive: '2026-03-11',
    profilePhoto: '',
  },
  {
    id: '4',
    username: 'white_belt_warrior',
    belt: 'white',
    stripes: 2,
    streak: 3,
    totalSessions: 15,
    totalTechniques: 8,
    matTimeMinutes: 900,
    lastActive: '2026-03-10',
    profilePhoto: '',
  },
];

type LeaderboardType = 'streak' | 'sessions' | 'techniques' | 'mattime';

export default function FriendsScreen() {
  const insets = useSafeAreaInsets();
  const [search, setSearch] = useState('');
  const [activeBoard, setActiveBoard] = useState<LeaderboardType>('streak');

  const filteredFriends = useMemo(() => {
    if (!search) return MOCK_FRIENDS;
    return MOCK_FRIENDS.filter((f) =>
      f.username.toLowerCase().includes(search.toLowerCase())
    );
  }, [search]);

  const leaderboard = useMemo(() => {
    const sorted = [...MOCK_FRIENDS];
    switch (activeBoard) {
      case 'streak':
        sorted.sort((a, b) => b.streak - a.streak);
        break;
      case 'sessions':
        sorted.sort((a, b) => b.totalSessions - a.totalSessions);
        break;
      case 'techniques':
        sorted.sort((a, b) => b.totalTechniques - a.totalTechniques);
        break;
      case 'mattime':
        sorted.sort((a, b) => b.matTimeMinutes - a.matTimeMinutes);
        break;
    }
    return sorted;
  }, [activeBoard]);

  const getLeaderboardValue = (friend: Friend) => {
    switch (activeBoard) {
      case 'streak':
        return `${friend.streak} days`;
      case 'sessions':
        return `${friend.totalSessions}`;
      case 'techniques':
        return `${friend.totalTechniques}`;
      case 'mattime':
        return formatMinutes(friend.matTimeMinutes);
    }
  };

  const boards: { key: LeaderboardType; label: string; icon: React.ReactNode }[] = [
    { key: 'streak', label: 'Streak', icon: <Flame color={Colors.gold} size={16} /> },
    { key: 'sessions', label: 'Sessions', icon: <Calendar color={Colors.gold} size={16} /> },
    { key: 'techniques', label: 'Techniques', icon: <Brain color={Colors.gold} size={16} /> },
    { key: 'mattime', label: 'Mat Time', icon: <Clock color={Colors.gold} size={16} /> },
  ];

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <View style={styles.header}>
        <Text style={styles.title}>Friends</Text>
        <Text style={styles.subtitle}>{MOCK_FRIENDS.length} training partners</Text>
      </View>

      <View style={styles.searchRow}>
        <View style={styles.searchBar}>
          <Search color={Colors.gray400} size={18} />
          <TextInput
            style={styles.searchInput}
            value={search}
            onChangeText={setSearch}
            placeholder="Search by username..."
            placeholderTextColor={Colors.gray400}
          />
        </View>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        <View style={styles.leaderboardSection}>
          <View style={styles.sectionHeader}>
            <Trophy color={Colors.gold} size={20} />
            <Text style={styles.sectionTitle}>Leaderboards</Text>
          </View>
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            <View style={styles.boardTabs}>
              {boards.map((b) => (
                <TouchableOpacity
                  key={b.key}
                  style={[styles.boardTab, activeBoard === b.key && styles.boardTabActive]}
                  onPress={() => setActiveBoard(b.key)}
                >
                  {b.icon}
                  <Text
                    style={[
                      styles.boardTabText,
                      activeBoard === b.key && styles.boardTabTextActive,
                    ]}
                  >
                    {b.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </ScrollView>

          {leaderboard.map((friend, index) => (
            <View key={friend.id} style={styles.leaderRow}>
              <View style={styles.leaderRank}>
                <Text
                  style={[
                    styles.rankText,
                    index === 0 && { color: Colors.gold },
                    index === 1 && { color: Colors.gray200 },
                    index === 2 && { color: '#CD7F32' },
                  ]}
                >
                  {index + 1}
                </Text>
              </View>
              <View
                style={[styles.leaderAvatar, { backgroundColor: getBeltColor(friend.belt) }]}
              >
                <Text style={[styles.avatarText, friend.belt === 'white' && { color: Colors.navy }]}>
                  {friend.username.charAt(0).toUpperCase()}
                </Text>
              </View>
              <View style={styles.leaderInfo}>
                <Text style={styles.leaderName}>{friend.username}</Text>
                <View style={styles.leaderMeta}>
                  <View
                    style={[styles.beltDot, { backgroundColor: getBeltColor(friend.belt) }]}
                  />
                  <Text style={styles.leaderBelt}>
                    {friend.belt} belt · {friend.stripes} stripes
                  </Text>
                </View>
              </View>
              <Text style={styles.leaderValue}>{getLeaderboardValue(friend)}</Text>
            </View>
          ))}
        </View>

        <View style={styles.friendsListSection}>
          <Text style={styles.sectionTitle}>All Friends</Text>
          {filteredFriends.map((friend) => (
            <View key={friend.id} style={styles.friendCard}>
              <View
                style={[styles.friendAvatar, { backgroundColor: getBeltColor(friend.belt) }]}
              >
                <Text style={[styles.friendAvatarText, friend.belt === 'white' && { color: Colors.navy }]}>
                  {friend.username.charAt(0).toUpperCase()}
                </Text>
              </View>
              <View style={styles.friendInfo}>
                <Text style={styles.friendName}>{friend.username}</Text>
                <Text style={styles.friendBelt}>
                  {friend.belt} belt · {friend.stripes} stripes
                </Text>
              </View>
              <View style={styles.friendStats}>
                <View style={styles.friendStatRow}>
                  <Flame color={Colors.gold} size={14} />
                  <Text style={styles.friendStatText}>{friend.streak}</Text>
                </View>
                <Text style={styles.friendLastActive}>
                  {friend.lastActive === '2026-03-13' ? 'Today' : 'Recently'}
                </Text>
              </View>
            </View>
          ))}
        </View>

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
  header: {
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 8,
  },
  title: {
    color: Colors.offWhite,
    fontSize: 28,
    fontWeight: '700' as const,
  },
  subtitle: {
    color: Colors.gray300,
    fontSize: 14,
    marginTop: 4,
  },
  searchRow: {
    paddingHorizontal: 20,
    marginTop: 12,
    marginBottom: 8,
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.card,
    borderRadius: 12,
    paddingHorizontal: 14,
    gap: 10,
    borderWidth: 1,
    borderColor: Colors.cardBorder,
  },
  searchInput: {
    flex: 1,
    color: Colors.offWhite,
    fontSize: 15,
    paddingVertical: 12,
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingTop: 8,
  },
  leaderboardSection: {
    marginBottom: 28,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 12,
  },
  sectionTitle: {
    color: Colors.offWhite,
    fontSize: 18,
    fontWeight: '700' as const,
  },
  boardTabs: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 16,
  },
  boardTab: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: Colors.card,
    borderWidth: 1,
    borderColor: Colors.cardBorder,
  },
  boardTabActive: {
    backgroundColor: Colors.navyLight,
    borderColor: Colors.gold,
  },
  boardTabText: {
    color: Colors.gray400,
    fontSize: 13,
    fontWeight: '600' as const,
  },
  boardTabTextActive: {
    color: Colors.gold,
  },
  leaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.card,
    borderRadius: 12,
    padding: 14,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: Colors.cardBorder,
  },
  leaderRank: {
    width: 28,
    alignItems: 'center',
  },
  rankText: {
    color: Colors.gray400,
    fontSize: 16,
    fontWeight: '800' as const,
  },
  leaderAvatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: 8,
  },
  avatarText: {
    color: Colors.offWhite,
    fontSize: 16,
    fontWeight: '700' as const,
  },
  leaderInfo: {
    flex: 1,
    marginLeft: 12,
    gap: 4,
  },
  leaderName: {
    color: Colors.offWhite,
    fontSize: 15,
    fontWeight: '600' as const,
  },
  leaderMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  beltDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  leaderBelt: {
    color: Colors.gray400,
    fontSize: 12,
  },
  leaderValue: {
    color: Colors.gold,
    fontSize: 16,
    fontWeight: '800' as const,
  },
  friendsListSection: {
    gap: 10,
  },
  friendCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.card,
    borderRadius: 12,
    padding: 14,
    borderWidth: 1,
    borderColor: Colors.cardBorder,
  },
  friendAvatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
  },
  friendAvatarText: {
    color: Colors.offWhite,
    fontSize: 18,
    fontWeight: '700' as const,
  },
  friendInfo: {
    flex: 1,
    marginLeft: 12,
    gap: 4,
  },
  friendName: {
    color: Colors.offWhite,
    fontSize: 15,
    fontWeight: '600' as const,
  },
  friendBelt: {
    color: Colors.gray400,
    fontSize: 13,
  },
  friendStats: {
    alignItems: 'flex-end' as const,
    gap: 4,
  },
  friendStatRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  friendStatText: {
    color: Colors.offWhite,
    fontSize: 14,
    fontWeight: '700' as const,
  },
  friendLastActive: {
    color: Colors.gray400,
    fontSize: 11,
  },
});
