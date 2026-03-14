import React, { useState, useMemo, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Alert,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import {
  Search,
  Flame,
  Calendar,
  Brain,
  Clock,
  Trophy,
  UserPlus,
  Check,
  X,
  Swords,
  Bell,
} from 'lucide-react-native';
import * as Haptics from 'expo-haptics';
import Colors from '@/constants/colors';
import { Friend, FriendRequest, Challenge } from '@/types';
import { getBeltColor, formatMinutes, generateId } from '@/utils/helpers';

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

const MOCK_REQUESTS: FriendRequest[] = [
  {
    id: 'req1',
    fromUserId: 'u5',
    fromUsername: 'triangle_tom',
    fromBelt: 'blue',
    toUserId: 'me',
    toUsername: 'me',
    status: 'pending',
    createdAt: '2026-03-12T10:00:00Z',
  },
  {
    id: 'req2',
    fromUserId: 'u6',
    fromUsername: 'kimura_king',
    fromBelt: 'purple',
    toUserId: 'me',
    toUsername: 'me',
    status: 'pending',
    createdAt: '2026-03-11T14:30:00Z',
  },
];

const MOCK_CHALLENGES: Challenge[] = [
  {
    id: 'ch1',
    challengerId: 'me',
    challengerName: 'You',
    challengedId: '1',
    challengedName: 'jiu_johnny',
    type: 'streak',
    duration: 7,
    startDate: '2026-03-10',
    endDate: '2026-03-17',
    challengerProgress: 4,
    challengedProgress: 3,
    status: 'active',
  },
  {
    id: 'ch2',
    challengerId: '2',
    challengerName: 'guard_queen',
    challengedId: 'me',
    challengedName: 'You',
    type: 'sessions',
    duration: 14,
    startDate: '2026-03-01',
    endDate: '2026-03-15',
    challengerProgress: 8,
    challengedProgress: 6,
    status: 'active',
  },
];

type LeaderboardType = 'streak' | 'sessions' | 'techniques' | 'mattime';
type TabType = 'friends' | 'requests' | 'challenges';

export default function FriendsScreen() {
  const insets = useSafeAreaInsets();
  const _router = useRouter();
  const [search, setSearch] = useState('');
  const [activeBoard, setActiveBoard] = useState<LeaderboardType>('streak');
  const [activeTab, setActiveTab] = useState<TabType>('friends');
  const [requests, setRequests] = useState<FriendRequest[]>(MOCK_REQUESTS);
  const [challenges, setChallenges] = useState<Challenge[]>(MOCK_CHALLENGES);
  const [addFriendInput, setAddFriendInput] = useState('');
  const [showAddFriend, setShowAddFriend] = useState(false);

  const pendingRequests = useMemo(
    () => requests.filter((r) => r.status === 'pending'),
    [requests]
  );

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

  const handleAcceptRequest = useCallback((id: string) => {
    void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    setRequests((prev) =>
      prev.map((r) => (r.id === id ? { ...r, status: 'accepted' as const } : r))
    );
  }, []);

  const handleDeclineRequest = useCallback((id: string) => {
    void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    setRequests((prev) =>
      prev.map((r) => (r.id === id ? { ...r, status: 'declined' as const } : r))
    );
  }, []);

  const handleSendRequest = useCallback(() => {
    const trimmed = addFriendInput.trim();
    if (!trimmed) return;
    void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    Alert.alert('Request Sent', `Friend request sent to "${trimmed}"`);
    setAddFriendInput('');
    setShowAddFriend(false);
  }, [addFriendInput]);

  const handleChallengeFriend = useCallback((friend: Friend) => {
    Alert.alert(
      'Challenge ' + friend.username,
      'Choose challenge type and duration',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: '7-Day Streak',
          onPress: () => {
            void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
            const newChallenge: Challenge = {
              id: generateId(),
              challengerId: 'me',
              challengerName: 'You',
              challengedId: friend.id,
              challengedName: friend.username,
              type: 'streak',
              duration: 7,
              startDate: new Date().toISOString().split('T')[0],
              endDate: new Date(Date.now() + 7 * 86400000).toISOString().split('T')[0],
              challengerProgress: 0,
              challengedProgress: 0,
              status: 'active',
            };
            setChallenges((prev) => [newChallenge, ...prev]);
            Alert.alert('Challenge Sent!', `You challenged ${friend.username} to a 7-day streak race!`);
          },
        },
        {
          text: '14-Day Sessions',
          onPress: () => {
            void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
            const newChallenge: Challenge = {
              id: generateId(),
              challengerId: 'me',
              challengerName: 'You',
              challengedId: friend.id,
              challengedName: friend.username,
              type: 'sessions',
              duration: 14,
              startDate: new Date().toISOString().split('T')[0],
              endDate: new Date(Date.now() + 14 * 86400000).toISOString().split('T')[0],
              challengerProgress: 0,
              challengedProgress: 0,
              status: 'active',
            };
            setChallenges((prev) => [newChallenge, ...prev]);
            Alert.alert('Challenge Sent!', `You challenged ${friend.username} to a 14-day session race!`);
          },
        },
      ]
    );
  }, []);

  const getChallengeTypeLabel = (type: string) => {
    const labels: Record<string, string> = {
      streak: 'Streak',
      sessions: 'Sessions',
      techniques: 'Techniques',
      mattime: 'Mat Time',
    };
    return labels[type] || type;
  };

  const boards: { key: LeaderboardType; label: string; icon: React.ReactNode }[] = [
    { key: 'streak', label: 'Streak', icon: <Flame color={Colors.gold} size={16} /> },
    { key: 'sessions', label: 'Sessions', icon: <Calendar color={Colors.gold} size={16} /> },
    { key: 'techniques', label: 'Techniques', icon: <Brain color={Colors.gold} size={16} /> },
    { key: 'mattime', label: 'Mat Time', icon: <Clock color={Colors.gold} size={16} /> },
  ];

  const tabs: { key: TabType; label: string; badge?: number }[] = [
    { key: 'friends', label: 'Friends' },
    { key: 'requests', label: 'Requests', badge: pendingRequests.length },
    { key: 'challenges', label: 'Challenges', badge: challenges.filter((c) => c.status === 'active').length },
  ];

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <View style={styles.header}>
        <Text style={styles.title}>Friends</Text>
        <TouchableOpacity
          style={styles.addBtn}
          onPress={() => setShowAddFriend(!showAddFriend)}
        >
          <UserPlus color={Colors.gold} size={22} />
        </TouchableOpacity>
      </View>

      {showAddFriend && (
        <View style={styles.addFriendSection}>
          <Text style={styles.addFriendLabel}>Add a training partner</Text>
          <View style={styles.addFriendRow}>
            <TextInput
              style={styles.addFriendInput}
              value={addFriendInput}
              onChangeText={setAddFriendInput}
              placeholder="Enter username..."
              placeholderTextColor={Colors.gray400}
              autoCapitalize="none"
              autoCorrect={false}
              onSubmitEditing={handleSendRequest}
              returnKeyType="send"
            />
            <TouchableOpacity
              style={[styles.sendBtn, !addFriendInput.trim() && styles.sendBtnDisabled]}
              onPress={handleSendRequest}
              disabled={!addFriendInput.trim()}
            >
              <UserPlus color={Colors.navy} size={18} />
              <Text style={styles.sendBtnText}>Send</Text>
            </TouchableOpacity>
          </View>
        </View>
      )}

      <View style={styles.tabRow}>
        {tabs.map((tab) => (
          <TouchableOpacity
            key={tab.key}
            style={[styles.tab, activeTab === tab.key && styles.tabActive]}
            onPress={() => setActiveTab(tab.key)}
          >
            <Text style={[styles.tabText, activeTab === tab.key && styles.tabTextActive]}>
              {tab.label}
            </Text>
            {(tab.badge ?? 0) > 0 && (
              <View style={styles.tabBadge}>
                <Text style={styles.tabBadgeText}>{tab.badge}</Text>
              </View>
            )}
          </TouchableOpacity>
        ))}
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {activeTab === 'requests' && (
          <View>
            {pendingRequests.length === 0 ? (
              <View style={styles.emptyState}>
                <Bell color={Colors.gray400} size={48} />
                <Text style={styles.emptyTitle}>No pending requests</Text>
                <Text style={styles.emptyText}>
                  When someone sends you a friend request, it will appear here.
                </Text>
              </View>
            ) : (
              <>
                <Text style={styles.sectionTitle}>Pending Requests</Text>
                {pendingRequests.map((req) => (
                  <View key={req.id} style={styles.requestCard}>
                    <View
                      style={[styles.requestAvatar, { backgroundColor: getBeltColor(req.fromBelt) }]}
                    >
                      <Text style={[styles.requestAvatarText, req.fromBelt === 'white' && { color: Colors.navy }]}>
                        {req.fromUsername.charAt(0).toUpperCase()}
                      </Text>
                    </View>
                    <View style={styles.requestInfo}>
                      <Text style={styles.requestName}>{req.fromUsername}</Text>
                      <Text style={styles.requestBelt}>
                        {req.fromBelt} belt
                      </Text>
                    </View>
                    <View style={styles.requestActions}>
                      <TouchableOpacity
                        style={styles.acceptBtn}
                        onPress={() => handleAcceptRequest(req.id)}
                      >
                        <Check color={Colors.navy} size={18} strokeWidth={3} />
                      </TouchableOpacity>
                      <TouchableOpacity
                        style={styles.declineBtn}
                        onPress={() => handleDeclineRequest(req.id)}
                      >
                        <X color={Colors.error} size={18} strokeWidth={3} />
                      </TouchableOpacity>
                    </View>
                  </View>
                ))}
              </>
            )}

            {requests.filter((r) => r.status !== 'pending').length > 0 && (
              <View style={styles.pastRequestsSection}>
                <Text style={styles.sectionTitle}>Past Requests</Text>
                {requests
                  .filter((r) => r.status !== 'pending')
                  .map((req) => (
                    <View key={req.id} style={styles.pastRequestCard}>
                      <View
                        style={[styles.pastRequestAvatar, { backgroundColor: getBeltColor(req.fromBelt) }]}
                      >
                        <Text style={[styles.pastRequestAvatarText, req.fromBelt === 'white' && { color: Colors.navy }]}>
                          {req.fromUsername.charAt(0).toUpperCase()}
                        </Text>
                      </View>
                      <View style={styles.requestInfo}>
                        <Text style={styles.requestName}>{req.fromUsername}</Text>
                        <Text style={styles.requestBelt}>
                          {req.fromBelt} belt
                        </Text>
                      </View>
                      <View
                        style={[
                          styles.statusBadge,
                          req.status === 'accepted' && styles.statusAccepted,
                          req.status === 'declined' && styles.statusDeclined,
                        ]}
                      >
                        <Text
                          style={[
                            styles.statusText,
                            req.status === 'accepted' && styles.statusAcceptedText,
                            req.status === 'declined' && styles.statusDeclinedText,
                          ]}
                        >
                          {req.status === 'accepted' ? 'Accepted' : 'Declined'}
                        </Text>
                      </View>
                    </View>
                  ))}
              </View>
            )}
          </View>
        )}

        {activeTab === 'challenges' && (
          <View>
            {challenges.filter((c) => c.status === 'active').length > 0 && (
              <View style={styles.challengeSection}>
                <Text style={styles.sectionTitle}>Active Challenges</Text>
                {challenges
                  .filter((c) => c.status === 'active')
                  .map((ch) => {
                    const isChallenger = ch.challengerId === 'me';
                    const myProgress = isChallenger ? ch.challengerProgress : ch.challengedProgress;
                    const theirProgress = isChallenger ? ch.challengedProgress : ch.challengerProgress;
                    const opponentName = isChallenger ? ch.challengedName : ch.challengerName;
                    const maxProgress = Math.max(myProgress, theirProgress, 1);
                    return (
                      <View key={ch.id} style={styles.challengeCard}>
                        <View style={styles.challengeHeader}>
                          <View style={styles.challengeTypeBadge}>
                            <Swords color={Colors.gold} size={14} />
                            <Text style={styles.challengeTypeText}>
                              {getChallengeTypeLabel(ch.type)} · {ch.duration} days
                            </Text>
                          </View>
                          <Text style={styles.challengeDate}>
                            Ends {ch.endDate}
                          </Text>
                        </View>
                        <View style={styles.challengeProgress}>
                          <View style={styles.challengePlayer}>
                            <Text style={styles.challengePlayerName}>You</Text>
                            <Text style={styles.challengePlayerScore}>{myProgress}</Text>
                          </View>
                          <View style={styles.challengeBarsContainer}>
                            <View style={styles.challengeBarBg}>
                              <View
                                style={[
                                  styles.challengeBarFill,
                                  styles.challengeBarMine,
                                  { width: `${(myProgress / maxProgress) * 100}%` },
                                ]}
                              />
                            </View>
                            <View style={styles.challengeBarBg}>
                              <View
                                style={[
                                  styles.challengeBarFill,
                                  styles.challengeBarTheirs,
                                  { width: `${(theirProgress / maxProgress) * 100}%` },
                                ]}
                              />
                            </View>
                          </View>
                          <View style={styles.challengePlayer}>
                            <Text style={styles.challengePlayerName}>{opponentName}</Text>
                            <Text style={styles.challengePlayerScore}>{theirProgress}</Text>
                          </View>
                        </View>
                      </View>
                    );
                  })}
              </View>
            )}

            {challenges.filter((c) => c.status === 'active').length === 0 && (
              <View style={styles.emptyState}>
                <Swords color={Colors.gray400} size={48} />
                <Text style={styles.emptyTitle}>No active challenges</Text>
                <Text style={styles.emptyText}>
                  Challenge a friend from the Friends tab to get started!
                </Text>
              </View>
            )}
          </View>
        )}

        {activeTab === 'friends' && (
          <>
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
                <TouchableOpacity
                  key={friend.id}
                  style={styles.friendCard}
                  onPress={() => handleChallengeFriend(friend)}
                  activeOpacity={0.8}
                >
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
                  <View style={styles.friendRight}>
                    <View style={styles.friendStatRow}>
                      <Flame color={Colors.gold} size={14} />
                      <Text style={styles.friendStatText}>{friend.streak}</Text>
                    </View>
                    <View style={styles.challengeHint}>
                      <Swords color={Colors.gray400} size={12} />
                      <Text style={styles.challengeHintText}>Challenge</Text>
                    </View>
                  </View>
                </TouchableOpacity>
              ))}
            </View>
          </>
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
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 8,
  },
  title: {
    color: Colors.offWhite,
    fontSize: 28,
    fontWeight: '700' as const,
  },
  addBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: Colors.card,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: Colors.gold,
  },
  addFriendSection: {
    paddingHorizontal: 20,
    paddingBottom: 12,
  },
  addFriendLabel: {
    color: Colors.gray300,
    fontSize: 13,
    fontWeight: '600' as const,
    textTransform: 'uppercase' as const,
    letterSpacing: 0.5,
    marginBottom: 8,
  },
  addFriendRow: {
    flexDirection: 'row',
    gap: 10,
  },
  addFriendInput: {
    flex: 1,
    backgroundColor: Colors.card,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    color: Colors.offWhite,
    fontSize: 15,
    borderWidth: 1,
    borderColor: Colors.cardBorder,
  },
  sendBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.gold,
    paddingHorizontal: 18,
    borderRadius: 12,
    gap: 6,
  },
  sendBtnDisabled: {
    opacity: 0.4,
  },
  sendBtnText: {
    color: Colors.navy,
    fontSize: 14,
    fontWeight: '700' as const,
  },
  tabRow: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    gap: 4,
    marginBottom: 4,
  },
  tab: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
    borderRadius: 10,
    gap: 6,
    backgroundColor: Colors.card,
    borderWidth: 1,
    borderColor: Colors.cardBorder,
  },
  tabActive: {
    backgroundColor: Colors.navyLight,
    borderColor: Colors.gold,
  },
  tabText: {
    color: Colors.gray400,
    fontSize: 13,
    fontWeight: '600' as const,
  },
  tabTextActive: {
    color: Colors.gold,
  },
  tabBadge: {
    backgroundColor: Colors.error,
    width: 20,
    height: 20,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tabBadgeText: {
    color: Colors.white,
    fontSize: 11,
    fontWeight: '700' as const,
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingTop: 12,
  },
  searchRow: {
    marginBottom: 16,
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
  friendRight: {
    alignItems: 'flex-end' as const,
    gap: 6,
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
  challengeHint: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  challengeHintText: {
    color: Colors.gray400,
    fontSize: 11,
  },
  requestCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.card,
    borderRadius: 14,
    padding: 14,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: Colors.gold,
  },
  requestAvatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  requestAvatarText: {
    color: Colors.offWhite,
    fontSize: 20,
    fontWeight: '700' as const,
  },
  requestInfo: {
    flex: 1,
    marginLeft: 12,
    gap: 4,
  },
  requestName: {
    color: Colors.offWhite,
    fontSize: 16,
    fontWeight: '600' as const,
  },
  requestBelt: {
    color: Colors.gray400,
    fontSize: 13,
  },
  requestActions: {
    flexDirection: 'row',
    gap: 8,
  },
  acceptBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: Colors.gold,
    alignItems: 'center',
    justifyContent: 'center',
  },
  declineBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: Colors.navyLight,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: Colors.cardBorder,
  },
  pastRequestsSection: {
    marginTop: 24,
  },
  pastRequestCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.card,
    borderRadius: 12,
    padding: 12,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: Colors.cardBorder,
    opacity: 0.7,
  },
  pastRequestAvatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pastRequestAvatarText: {
    color: Colors.offWhite,
    fontSize: 16,
    fontWeight: '700' as const,
  },
  statusBadge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
  },
  statusAccepted: {
    backgroundColor: '#1a3a2a',
  },
  statusDeclined: {
    backgroundColor: '#3a1a1a',
  },
  statusText: {
    fontSize: 12,
    fontWeight: '700' as const,
  },
  statusAcceptedText: {
    color: Colors.success,
  },
  statusDeclinedText: {
    color: Colors.error,
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: 60,
    gap: 12,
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
    paddingHorizontal: 32,
  },
  challengeSection: {
    gap: 4,
  },
  challengeCard: {
    backgroundColor: Colors.card,
    borderRadius: 14,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: Colors.cardBorder,
  },
  challengeHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 14,
  },
  challengeTypeBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: Colors.navyLight,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 8,
  },
  challengeTypeText: {
    color: Colors.gold,
    fontSize: 12,
    fontWeight: '600' as const,
  },
  challengeDate: {
    color: Colors.gray400,
    fontSize: 11,
  },
  challengeProgress: {
    gap: 8,
  },
  challengePlayer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  challengePlayerName: {
    color: Colors.offWhite,
    fontSize: 14,
    fontWeight: '600' as const,
  },
  challengePlayerScore: {
    color: Colors.gold,
    fontSize: 16,
    fontWeight: '800' as const,
  },
  challengeBarsContainer: {
    gap: 6,
  },
  challengeBarBg: {
    height: 8,
    backgroundColor: Colors.navyLight,
    borderRadius: 4,
    overflow: 'hidden',
  },
  challengeBarFill: {
    height: '100%',
    borderRadius: 4,
    minWidth: 4,
  },
  challengeBarMine: {
    backgroundColor: Colors.gold,
  },
  challengeBarTheirs: {
    backgroundColor: Colors.info,
  },
});
