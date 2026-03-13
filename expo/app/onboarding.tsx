import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  Animated,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { ChevronRight, ChevronLeft } from 'lucide-react-native';
import * as Haptics from 'expo-haptics';
import Colors from '@/constants/colors';
import { useUser } from '@/providers/UserProvider';
import { BeltLevel } from '@/types';
import { getBeltColor } from '@/utils/helpers';

const BELTS: { value: BeltLevel; label: string }[] = [
  { value: 'white', label: 'White' },
  { value: 'blue', label: 'Blue' },
  { value: 'purple', label: 'Purple' },
  { value: 'brown', label: 'Brown' },
  { value: 'black', label: 'Black' },
];

export default function OnboardingScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { completeOnboarding } = useUser();
  const [step, setStep] = useState(0);
  const [username, setUsername] = useState('');
  const [belt, setBelt] = useState<BeltLevel>('white');
  const [stripes, setStripes] = useState(0);
  const [gym, setGym] = useState('');

  const fadeAnim = useRef(new Animated.Value(1)).current;
  const slideAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    fadeAnim.setValue(0);
    slideAnim.setValue(30);
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 400,
        useNativeDriver: true,
      }),
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 400,
        useNativeDriver: true,
      }),
    ]).start();
  }, [step, fadeAnim, slideAnim]);

  const goNext = () => {
    if (step === 0 && !username.trim()) return;
    void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    if (step < 3) {
      setStep(step + 1);
    } else {
      completeOnboarding({ username: username.trim(), belt, stripes, gym: gym.trim() });
      router.replace('/');
    }
  };

  const goBack = () => {
    if (step > 0) setStep(step - 1);
  };

  const renderStep = () => {
    switch (step) {
      case 0:
        return (
          <Animated.View
            style={[styles.stepContent, { opacity: fadeAnim, transform: [{ translateY: slideAnim }] }]}
          >
            <Text style={styles.emoji}>🥋</Text>
            <Text style={styles.stepTitle}>What should we call you?</Text>
            <Text style={styles.stepSub}>Choose a unique username for your profile.</Text>
            <TextInput
              style={styles.bigInput}
              value={username}
              onChangeText={setUsername}
              placeholder="Username"
              placeholderTextColor={Colors.gray400}
              autoCapitalize="none"
              autoCorrect={false}
              maxLength={24}
              testID="onboarding-username"
            />
          </Animated.View>
        );
      case 1:
        return (
          <Animated.View
            style={[styles.stepContent, { opacity: fadeAnim, transform: [{ translateY: slideAnim }] }]}
          >
            <Text style={styles.emoji}>🔰</Text>
            <Text style={styles.stepTitle}>Select your belt</Text>
            <Text style={styles.stepSub}>Where are you on your journey?</Text>
            <View style={styles.beltGrid}>
              {BELTS.map((b) => (
                <TouchableOpacity
                  key={b.value}
                  style={[
                    styles.beltOption,
                    belt === b.value && styles.beltOptionActive,
                  ]}
                  onPress={() => {
                    setBelt(b.value);
                    void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                  }}
                >
                  <View style={[styles.beltSwatch, { backgroundColor: getBeltColor(b.value) }]} />
                  <Text
                    style={[styles.beltLabel, belt === b.value && styles.beltLabelActive]}
                  >
                    {b.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </Animated.View>
        );
      case 2:
        return (
          <Animated.View
            style={[styles.stepContent, { opacity: fadeAnim, transform: [{ translateY: slideAnim }] }]}
          >
            <Text style={styles.emoji}>⭐</Text>
            <Text style={styles.stepTitle}>How many stripes?</Text>
            <Text style={styles.stepSub}>Tap to set your stripe count (0-4).</Text>
            <View style={styles.stripeRow}>
              {[0, 1, 2, 3, 4].map((s) => (
                <TouchableOpacity
                  key={s}
                  style={[styles.stripeBtn, stripes === s && styles.stripeBtnActive]}
                  onPress={() => {
                    setStripes(s);
                    void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                  }}
                >
                  <Text style={[styles.stripeNumber, stripes === s && styles.stripeNumberActive]}>
                    {s}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
            <View style={styles.stripePreview}>
              <View style={[styles.previewBelt, { backgroundColor: getBeltColor(belt) }]}>
                {Array.from({ length: 4 }, (_, i) => (
                  <View
                    key={i}
                    style={[
                      styles.previewStripe,
                      i < stripes ? styles.previewStripeFilled : styles.previewStripeEmpty,
                    ]}
                  />
                ))}
              </View>
            </View>
          </Animated.View>
        );
      case 3:
        return (
          <Animated.View
            style={[styles.stepContent, { opacity: fadeAnim, transform: [{ translateY: slideAnim }] }]}
          >
            <Text style={styles.emoji}>🏛️</Text>
            <Text style={styles.stepTitle}>Your academy</Text>
            <Text style={styles.stepSub}>Optional — you can add this later.</Text>
            <TextInput
              style={styles.bigInput}
              value={gym}
              onChangeText={setGym}
              placeholder="Gym / Academy name"
              placeholderTextColor={Colors.gray400}
              maxLength={50}
            />
          </Animated.View>
        );
      default:
        return null;
    }
  };

  return (
    <View style={[styles.container, { paddingTop: insets.top, paddingBottom: insets.bottom }]}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={{ flex: 1 }}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.topSection}>
            <View style={styles.progressRow}>
              {[0, 1, 2, 3].map((i) => (
                <View
                  key={i}
                  style={[
                    styles.progressDot,
                    i <= step && styles.progressDotActive,
                  ]}
                />
              ))}
            </View>

            {step === 0 && (
              <Animated.View style={[styles.welcomeSection, { opacity: fadeAnim }]}>
                <Text style={styles.brandText}>MATIQ</Text>
                <Text style={styles.tagline}>Intelligence Developed Through Drilling</Text>
                <Text style={styles.byLine}>by Frameworks</Text>
              </Animated.View>
            )}
          </View>

          {renderStep()}
        </ScrollView>

        <View style={styles.navRow}>
          {step > 0 ? (
            <TouchableOpacity style={styles.backBtn} onPress={goBack}>
              <ChevronLeft color={Colors.gray300} size={24} />
            </TouchableOpacity>
          ) : (
            <View style={{ width: 48 }} />
          )}
          <TouchableOpacity
            style={[styles.nextBtn, step === 0 && !username.trim() && styles.nextBtnDisabled]}
            onPress={goNext}
            disabled={step === 0 && !username.trim()}
            testID="onboarding-next"
          >
            <Text style={styles.nextBtnText}>
              {step === 3 ? 'Get Started' : 'Continue'}
            </Text>
            <ChevronRight color={Colors.navy} size={20} />
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.navy,
  },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: 24,
  },
  topSection: {
    alignItems: 'center',
    paddingTop: 24,
  },
  progressRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 32,
  },
  progressDot: {
    width: 32,
    height: 4,
    borderRadius: 2,
    backgroundColor: Colors.navyLight,
  },
  progressDotActive: {
    backgroundColor: Colors.gold,
  },
  welcomeSection: {
    alignItems: 'center',
    marginBottom: 16,
  },
  brandText: {
    color: Colors.gold,
    fontSize: 32,
    fontWeight: '900' as const,
    letterSpacing: 4,
  },
  tagline: {
    color: Colors.offWhite,
    fontSize: 16,
    fontWeight: '500' as const,
    marginTop: 8,
  },
  byLine: {
    color: Colors.gray400,
    fontSize: 13,
    marginTop: 4,
  },
  stepContent: {
    alignItems: 'center',
    paddingTop: 32,
    flex: 1,
  },
  emoji: {
    fontSize: 56,
    marginBottom: 20,
  },
  stepTitle: {
    color: Colors.offWhite,
    fontSize: 26,
    fontWeight: '700' as const,
    textAlign: 'center' as const,
    marginBottom: 8,
  },
  stepSub: {
    color: Colors.gray300,
    fontSize: 15,
    textAlign: 'center' as const,
    marginBottom: 32,
    paddingHorizontal: 16,
  },
  bigInput: {
    width: '100%',
    backgroundColor: Colors.card,
    borderRadius: 16,
    padding: 18,
    color: Colors.offWhite,
    fontSize: 18,
    fontWeight: '600' as const,
    textAlign: 'center' as const,
    borderWidth: 2,
    borderColor: Colors.cardBorder,
  },
  beltGrid: {
    width: '100%',
    gap: 12,
  },
  beltOption: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.card,
    borderRadius: 14,
    padding: 16,
    gap: 16,
    borderWidth: 2,
    borderColor: Colors.cardBorder,
  },
  beltOptionActive: {
    borderColor: Colors.gold,
  },
  beltSwatch: {
    width: 40,
    height: 16,
    borderRadius: 4,
  },
  beltLabel: {
    color: Colors.gray300,
    fontSize: 17,
    fontWeight: '600' as const,
  },
  beltLabelActive: {
    color: Colors.offWhite,
  },
  stripeRow: {
    flexDirection: 'row',
    gap: 16,
    marginBottom: 32,
  },
  stripeBtn: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: Colors.card,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: Colors.cardBorder,
  },
  stripeBtnActive: {
    borderColor: Colors.gold,
    backgroundColor: Colors.navyLight,
  },
  stripeNumber: {
    color: Colors.gray400,
    fontSize: 22,
    fontWeight: '700' as const,
  },
  stripeNumberActive: {
    color: Colors.gold,
  },
  stripePreview: {
    alignItems: 'center',
  },
  previewBelt: {
    flexDirection: 'row',
    width: 160,
    height: 24,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'flex-end',
    paddingRight: 12,
    gap: 6,
  },
  previewStripe: {
    width: 4,
    height: 16,
    borderRadius: 2,
  },
  previewStripeFilled: {
    backgroundColor: Colors.offWhite,
  },
  previewStripeEmpty: {
    backgroundColor: 'rgba(255,255,255,0.2)',
  },
  navRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 24,
    paddingVertical: 16,
  },
  backBtn: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: Colors.card,
    alignItems: 'center',
    justifyContent: 'center',
  },
  nextBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.gold,
    paddingHorizontal: 28,
    paddingVertical: 16,
    borderRadius: 28,
    gap: 8,
  },
  nextBtnDisabled: {
    opacity: 0.4,
  },
  nextBtnText: {
    color: Colors.navy,
    fontSize: 16,
    fontWeight: '700' as const,
  },
});
