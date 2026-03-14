import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Switch,
  Alert,
} from 'react-native';
import { Stack, useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  User,
  Bell,
  Shield,
  Download,
  Trash2,
  LogOut,
  ChevronRight,
  Pencil,
  Save,
  Crown,
  Lock,
} from 'lucide-react-native';
import * as Haptics from 'expo-haptics';
import Colors from '@/constants/colors';
import { useUser } from '@/providers/UserProvider';
import { useSessions } from '@/providers/SessionProvider';
import { useTechniques } from '@/providers/TechniqueProvider';
import { BeltLevel } from '@/types';
import { getBeltColor, formatMinutes } from '@/utils/helpers';

const BELTS: { value: BeltLevel; label: string }[] = [
  { value: 'white', label: 'White' },
  { value: 'blue', label: 'Blue' },
  { value: 'purple', label: 'Purple' },
  { value: 'brown', label: 'Brown' },
  { value: 'black', label: 'Black' },
];

export default function SettingsScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { user, updateUser, resetUser } = useUser();
  const { publishedSessions, totalMatTime } = useSessions();
  const { techniques } = useTechniques();

  const [editingProfile, setEditingProfile] = useState(false);
  const [username, setUsername] = useState(user.username);
  const [bio, setBio] = useState(user.bio);
  const [gym, setGym] = useState(user.gym);
  const [belt, setBelt] = useState(user.belt);
  const [stripes, setStripes] = useState(user.stripes);
  const [notifications, setNotifications] = useState(user.notificationsEnabled);
  const [isPublic, setIsPublic] = useState(user.isPublic);
  const [dailyReminder, setDailyReminder] = useState(true);
  const [weeklyReview, setWeeklyReview] = useState(true);
  const [challengeUpdates, setChallengeUpdates] = useState(true);

  const handleSaveProfile = useCallback(() => {
    updateUser({
      username: username.trim(),
      bio: bio.trim(),
      gym: gym.trim(),
      belt,
      stripes,
    });
    void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    setEditingProfile(false);
  }, [username, bio, gym, belt, stripes, updateUser]);

  const handleToggleNotifications = useCallback((value: boolean) => {
    setNotifications(value);
    updateUser({ notificationsEnabled: value });
    void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
  }, [updateUser]);

  const handleTogglePrivacy = useCallback((value: boolean) => {
    setIsPublic(value);
    updateUser({ isPublic: value });
    void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
  }, [updateUser]);

  const handleExportData = useCallback(() => {
    Alert.alert(
      'Export Data',
      `Your data includes:\n• ${publishedSessions.length} sessions\n• ${techniques.length} techniques\n• ${formatMinutes(totalMatTime)} total mat time\n\nExport format:`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'CSV',
          onPress: () => {
            void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
            Alert.alert('Export Ready', 'Your CSV data has been prepared for download.');
          },
        },
        {
          text: 'PDF',
          onPress: () => {
            void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
            Alert.alert('Export Ready', 'Your PDF report has been prepared for download.');
          },
        },
      ]
    );
  }, [publishedSessions, techniques, totalMatTime]);

  const handleDeleteAccount = useCallback(() => {
    Alert.alert(
      'Delete Account',
      'This will permanently delete all your data including sessions, techniques, and profile. This cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete Everything',
          style: 'destructive',
          onPress: () => {
            Alert.alert(
              'Are you absolutely sure?',
              'Type "DELETE" to confirm account deletion.',
              [
                { text: 'Cancel', style: 'cancel' },
                {
                  text: 'Confirm Delete',
                  style: 'destructive',
                  onPress: () => {
                    void resetUser();
                    router.replace('/onboarding');
                  },
                },
              ]
            );
          },
        },
      ]
    );
  }, [resetUser, router]);

  const handleLogout = useCallback(() => {
    Alert.alert('Log Out', 'Are you sure you want to log out?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Log Out',
        style: 'destructive',
        onPress: () => {
          void resetUser();
          router.replace('/onboarding');
        },
      },
    ]);
  }, [resetUser, router]);

  return (
    <View style={styles.container}>
      <Stack.Screen
        options={{
          title: 'Settings',
          headerStyle: { backgroundColor: Colors.navy },
          headerTintColor: Colors.offWhite,
        }}
      />
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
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
          <View style={styles.sectionHeaderRow}>
            <User color={Colors.gold} size={18} />
            <Text style={styles.sectionTitle}>Profile</Text>
            <TouchableOpacity
              style={styles.editToggle}
              onPress={() => {
                if (editingProfile) {
                  handleSaveProfile();
                } else {
                  setEditingProfile(true);
                }
              }}
            >
              {editingProfile ? (
                <>
                  <Save color={Colors.navy} size={14} />
                  <Text style={styles.editToggleText}>Save</Text>
                </>
              ) : (
                <>
                  <Pencil color={Colors.gold} size={14} />
                  <Text style={[styles.editToggleText, { color: Colors.gold }]}>Edit</Text>
                </>
              )}
            </TouchableOpacity>
          </View>

          {editingProfile ? (
            <View style={styles.editSection}>
              <View style={styles.field}>
                <Text style={styles.fieldLabel}>Username</Text>
                <TextInput
                  style={styles.fieldInput}
                  value={username}
                  onChangeText={setUsername}
                  placeholderTextColor={Colors.gray400}
                  maxLength={24}
                  autoCapitalize="none"
                />
              </View>
              <View style={styles.field}>
                <Text style={styles.fieldLabel}>Bio</Text>
                <TextInput
                  style={[styles.fieldInput, styles.bioInput]}
                  value={bio}
                  onChangeText={setBio}
                  placeholder="Tell others about your journey..."
                  placeholderTextColor={Colors.gray400}
                  maxLength={140}
                  multiline
                />
                <Text style={styles.charCount}>{bio.length}/140</Text>
              </View>
              <View style={styles.field}>
                <Text style={styles.fieldLabel}>Gym / Academy</Text>
                <TextInput
                  style={styles.fieldInput}
                  value={gym}
                  onChangeText={setGym}
                  placeholder="Academy name"
                  placeholderTextColor={Colors.gray400}
                />
              </View>
              <View style={styles.field}>
                <Text style={styles.fieldLabel}>Belt</Text>
                <View style={styles.beltRow}>
                  {BELTS.map((b) => (
                    <TouchableOpacity
                      key={b.value}
                      style={[styles.beltChip, belt === b.value && styles.beltChipActive]}
                      onPress={() => setBelt(b.value)}
                    >
                      <View style={[styles.beltDot, { backgroundColor: getBeltColor(b.value) }]} />
                      <Text style={[styles.beltChipText, belt === b.value && styles.beltChipTextActive]}>
                        {b.label}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>
              <View style={styles.field}>
                <Text style={styles.fieldLabel}>Stripes</Text>
                <View style={styles.stripeRow}>
                  {[0, 1, 2, 3, 4].map((s) => (
                    <TouchableOpacity
                      key={s}
                      style={[styles.stripeChip, stripes === s && styles.stripeChipActive]}
                      onPress={() => setStripes(s)}
                    >
                      <Text style={[styles.stripeChipText, stripes === s && styles.stripeChipTextActive]}>
                        {s}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>
            </View>
          ) : (
            <View style={styles.profileSummary}>
              <View style={[styles.profileAvatar, { backgroundColor: getBeltColor(user.belt) }]}>
                <Text style={[styles.profileAvatarText, user.belt === 'white' && { color: Colors.navy }]}>
                  {(user.username || 'A').charAt(0).toUpperCase()}
                </Text>
              </View>
              <View style={styles.profileDetails}>
                <Text style={styles.profileName}>{user.username || 'Athlete'}</Text>
                <Text style={styles.profileBelt}>
                  {user.belt?.charAt(0).toUpperCase()}{user.belt?.slice(1)} Belt · {user.stripes} stripes
                </Text>
                {user.gym ? <Text style={styles.profileGym}>{user.gym}</Text> : null}
                {user.bio ? <Text style={styles.profileBio}>{user.bio}</Text> : null}
              </View>
            </View>
          )}
        </View>

        <View style={styles.section}>
          <View style={styles.sectionHeaderRow}>
            <Bell color={Colors.gold} size={18} />
            <Text style={styles.sectionTitle}>Notifications</Text>
          </View>
          <View style={styles.settingRow}>
            <View style={styles.settingInfo}>
              <Text style={styles.settingLabel}>Push Notifications</Text>
              <Text style={styles.settingDesc}>Enable all notifications</Text>
            </View>
            <Switch
              value={notifications}
              onValueChange={handleToggleNotifications}
              trackColor={{ false: Colors.navyLight, true: Colors.gold }}
              thumbColor={Colors.white}
            />
          </View>
          <View style={styles.settingRow}>
            <View style={styles.settingInfo}>
              <Text style={styles.settingLabel}>Daily Drill Reminder</Text>
              <Text style={styles.settingDesc}>Technique of the day each morning</Text>
            </View>
            <Switch
              value={dailyReminder}
              onValueChange={setDailyReminder}
              trackColor={{ false: Colors.navyLight, true: Colors.gold }}
              thumbColor={Colors.white}
            />
          </View>
          <View style={styles.settingRow}>
            <View style={styles.settingInfo}>
              <Text style={styles.settingLabel}>Weekly Review Prompt</Text>
              <Text style={styles.settingDesc}>Sunday review session reminder</Text>
            </View>
            <Switch
              value={weeklyReview}
              onValueChange={setWeeklyReview}
              trackColor={{ false: Colors.navyLight, true: Colors.gold }}
              thumbColor={Colors.white}
            />
          </View>
          <View style={styles.settingRow}>
            <View style={styles.settingInfo}>
              <Text style={styles.settingLabel}>Challenge Updates</Text>
              <Text style={styles.settingDesc}>Friend challenge activity</Text>
            </View>
            <Switch
              value={challengeUpdates}
              onValueChange={setChallengeUpdates}
              trackColor={{ false: Colors.navyLight, true: Colors.gold }}
              thumbColor={Colors.white}
            />
          </View>
        </View>

        <View style={styles.section}>
          <View style={styles.sectionHeaderRow}>
            <Shield color={Colors.gold} size={18} />
            <Text style={styles.sectionTitle}>Privacy</Text>
          </View>
          <View style={styles.settingRow}>
            <View style={styles.settingInfo}>
              <Text style={styles.settingLabel}>Public Profile</Text>
              <Text style={styles.settingDesc}>
                {isPublic ? 'Anyone can see your profile' : 'Only friends can see your profile'}
              </Text>
            </View>
            <Switch
              value={isPublic}
              onValueChange={handleTogglePrivacy}
              trackColor={{ false: Colors.navyLight, true: Colors.gold }}
              thumbColor={Colors.white}
            />
          </View>
        </View>

        <View style={styles.section}>
          <View style={styles.sectionHeaderRow}>
            <Download color={Colors.gold} size={18} />
            <Text style={styles.sectionTitle}>Data</Text>
          </View>
          <TouchableOpacity style={styles.actionRow} onPress={handleExportData}>
            <View style={styles.actionLeft}>
              <View style={[styles.actionIcon, { backgroundColor: '#1a2a3a' }]}>
                <Download color={Colors.info} size={18} />
              </View>
              <View>
                <Text style={styles.actionLabel}>Export Data</Text>
                <Text style={styles.actionDesc}>Download your sessions as PDF or CSV</Text>
              </View>
            </View>
            <ChevronRight color={Colors.gray400} size={20} />
          </TouchableOpacity>
        </View>

        <View style={styles.section}>
          <View style={styles.sectionHeaderRow}>
            <Text style={styles.sectionTitle}>Account</Text>
          </View>
          <TouchableOpacity style={styles.actionRow} onPress={handleLogout}>
            <View style={styles.actionLeft}>
              <View style={[styles.actionIcon, { backgroundColor: '#2a2a1a' }]}>
                <LogOut color={Colors.warning} size={18} />
              </View>
              <Text style={styles.actionLabel}>Log Out</Text>
            </View>
            <ChevronRight color={Colors.gray400} size={20} />
          </TouchableOpacity>
          <TouchableOpacity style={styles.actionRow} onPress={handleDeleteAccount}>
            <View style={styles.actionLeft}>
              <View style={[styles.actionIcon, { backgroundColor: '#3a1a1a' }]}>
                <Trash2 color={Colors.error} size={18} />
              </View>
              <Text style={[styles.actionLabel, { color: Colors.error }]}>Delete Account</Text>
            </View>
            <ChevronRight color={Colors.gray400} size={20} />
          </TouchableOpacity>
        </View>

        <View style={styles.footer}>
          <Text style={styles.footerBrand}>MATIQ</Text>
          <Text style={styles.footerTagline}>Intelligence Developed Through Drilling</Text>
          <Text style={styles.footerVersion}>Version 1.0.0 · by Frameworks</Text>
        </View>

        <View style={{ height: insets.bottom + 40 }} />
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
  section: {
    marginBottom: 28,
  },
  sectionHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 14,
  },
  sectionTitle: {
    color: Colors.offWhite,
    fontSize: 18,
    fontWeight: '700' as const,
    flex: 1,
  },
  editToggle: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 16,
    backgroundColor: Colors.gold,
  },
  editToggleText: {
    color: Colors.navy,
    fontSize: 13,
    fontWeight: '700' as const,
  },
  profileSummary: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.card,
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: Colors.cardBorder,
    gap: 16,
  },
  profileAvatar: {
    width: 60,
    height: 60,
    borderRadius: 30,
    alignItems: 'center',
    justifyContent: 'center',
  },
  profileAvatarText: {
    color: Colors.offWhite,
    fontSize: 24,
    fontWeight: '800' as const,
  },
  profileDetails: {
    flex: 1,
    gap: 3,
  },
  profileName: {
    color: Colors.offWhite,
    fontSize: 18,
    fontWeight: '700' as const,
  },
  profileBelt: {
    color: Colors.gray300,
    fontSize: 14,
  },
  profileGym: {
    color: Colors.gray400,
    fontSize: 13,
  },
  profileBio: {
    color: Colors.gray300,
    fontSize: 13,
    fontStyle: 'italic' as const,
    marginTop: 2,
  },
  editSection: {
    backgroundColor: Colors.card,
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: Colors.cardBorder,
    gap: 16,
  },
  field: {
    gap: 6,
  },
  fieldLabel: {
    color: Colors.gray300,
    fontSize: 12,
    fontWeight: '600' as const,
    textTransform: 'uppercase' as const,
    letterSpacing: 0.5,
  },
  fieldInput: {
    backgroundColor: Colors.navyLight,
    borderRadius: 10,
    padding: 12,
    color: Colors.offWhite,
    fontSize: 15,
    borderWidth: 1,
    borderColor: Colors.cardBorder,
  },
  bioInput: {
    minHeight: 60,
    textAlignVertical: 'top' as const,
  },
  charCount: {
    color: Colors.gray400,
    fontSize: 11,
    textAlign: 'right' as const,
  },
  beltRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  beltChip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    backgroundColor: Colors.navyLight,
    borderWidth: 1,
    borderColor: Colors.cardBorder,
    gap: 6,
  },
  beltChipActive: {
    borderColor: Colors.gold,
  },
  beltDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
  },
  beltChipText: {
    color: Colors.gray400,
    fontSize: 13,
    fontWeight: '600' as const,
  },
  beltChipTextActive: {
    color: Colors.gold,
  },
  stripeRow: {
    flexDirection: 'row',
    gap: 10,
  },
  stripeChip: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: Colors.navyLight,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: Colors.cardBorder,
  },
  stripeChipActive: {
    borderColor: Colors.gold,
    backgroundColor: Colors.card,
  },
  stripeChipText: {
    color: Colors.gray400,
    fontSize: 18,
    fontWeight: '700' as const,
  },
  stripeChipTextActive: {
    color: Colors.gold,
  },
  settingRow: {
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
  settingInfo: {
    flex: 1,
    marginRight: 12,
    gap: 2,
  },
  settingLabel: {
    color: Colors.offWhite,
    fontSize: 15,
    fontWeight: '600' as const,
  },
  settingDesc: {
    color: Colors.gray400,
    fontSize: 12,
  },
  actionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: Colors.card,
    borderRadius: 12,
    padding: 14,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: Colors.cardBorder,
  },
  actionLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  actionIcon: {
    width: 38,
    height: 38,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  actionLabel: {
    color: Colors.offWhite,
    fontSize: 15,
    fontWeight: '600' as const,
  },
  actionDesc: {
    color: Colors.gray400,
    fontSize: 12,
    marginTop: 2,
  },
  footer: {
    alignItems: 'center',
    paddingVertical: 32,
    gap: 4,
  },
  footerBrand: {
    color: Colors.gold,
    fontSize: 20,
    fontWeight: '900' as const,
    letterSpacing: 3,
  },
  footerTagline: {
    color: Colors.gray400,
    fontSize: 12,
  },
  footerVersion: {
    color: Colors.gray500,
    fontSize: 11,
    marginTop: 4,
  },
  proCard: {
    backgroundColor: Colors.navyLight,
    borderRadius: 16,
    padding: 18,
    marginBottom: 28,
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
    fontWeight: '700' as const,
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
