import React, { useState, useRef, useEffect, useMemo, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Animated,
} from 'react-native';
import { Stack, useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { X, Eye, Brain, Check } from 'lucide-react-native';
import * as Haptics from 'expo-haptics';
import Colors from '@/constants/colors';
import { useTechniques } from '@/providers/TechniqueProvider';
import { RecallRating, Technique } from '@/types';
import { POSITIONS } from '@/constants/positions';

export default function ReviewScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { getReviewTechniques, recordReview } = useTechniques();

  const [reviewTechniques, setReviewTechniques] = useState<Technique[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [revealed, setRevealed] = useState(false);
  const [scores, setScores] = useState<Record<string, RecallRating>>({});
  const [finished, setFinished] = useState(false);

  const flipAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(0)).current;
  const fadeAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    const techs = getReviewTechniques(5);
    setReviewTechniques(techs);
  }, [getReviewTechniques]);

  const currentTechnique = reviewTechniques[currentIndex];

  const handleReveal = useCallback(() => {
    setRevealed(true);
    void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    Animated.spring(flipAnim, {
      toValue: 1,
      tension: 50,
      friction: 8,
      useNativeDriver: true,
    }).start();
  }, [flipAnim]);

  const handleRate = useCallback((rating: RecallRating) => {
    if (!currentTechnique) return;
    void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);

    const newScores = { ...scores, [currentTechnique.id]: rating };
    setScores(newScores);

    if (currentIndex >= reviewTechniques.length - 1) {
      recordReview(newScores);
      setFinished(true);
      return;
    }

    Animated.parallel([
      Animated.timing(fadeAnim, { toValue: 0, duration: 200, useNativeDriver: true }),
      Animated.timing(slideAnim, { toValue: -50, duration: 200, useNativeDriver: true }),
    ]).start(() => {
      setCurrentIndex((prev) => prev + 1);
      setRevealed(false);
      flipAnim.setValue(0);
      slideAnim.setValue(50);
      fadeAnim.setValue(0);

      Animated.parallel([
        Animated.timing(fadeAnim, { toValue: 1, duration: 300, useNativeDriver: true }),
        Animated.spring(slideAnim, { toValue: 0, tension: 50, friction: 8, useNativeDriver: true }),
      ]).start();
    });
  }, [currentTechnique, currentIndex, reviewTechniques, scores, recordReview, fadeAnim, slideAnim, flipAnim]);

  const getPositionLabel = (pos: string) =>
    POSITIONS.find((p) => p.value === pos)?.label || pos;

  const summaryStats = useMemo(() => {
    const entries = Object.entries(scores);
    const easy = entries.filter(([_, r]) => r === 'easy').length;
    const medium = entries.filter(([_, r]) => r === 'medium').length;
    const hard = entries.filter(([_, r]) => r === 'hard').length;
    return { easy, medium, hard, total: entries.length };
  }, [scores]);

  if (reviewTechniques.length === 0) {
    return (
      <View style={styles.container}>
        <Stack.Screen options={{ headerShown: false }} />
        <View style={[styles.emptyContainer, { paddingTop: insets.top }]}>
          <View style={styles.emptyHeader}>
            <TouchableOpacity onPress={() => router.back()} style={styles.closeBtn}>
              <X color={Colors.gray300} size={24} />
            </TouchableOpacity>
          </View>
          <View style={styles.emptyContent}>
            <Brain color={Colors.gray400} size={64} />
            <Text style={styles.emptyTitle}>No techniques to review</Text>
            <Text style={styles.emptyText}>
              Add techniques by tagging them in your training sessions first.
            </Text>
            <TouchableOpacity
              style={styles.emptyBtn}
              onPress={() => router.back()}
            >
              <Text style={styles.emptyBtnText}>Go Back</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    );
  }

  if (finished) {
    return (
      <View style={styles.container}>
        <Stack.Screen options={{ headerShown: false }} />
        <View style={[styles.finishedContainer, { paddingTop: insets.top }]}>
          <View style={styles.finishedContent}>
            <View style={styles.finishedIcon}>
              <Check color={Colors.navy} size={48} strokeWidth={3} />
            </View>
            <Text style={styles.finishedTitle}>Review Complete!</Text>
            <Text style={styles.finishedSubtitle}>
              You reviewed {summaryStats.total} techniques
            </Text>

            <View style={styles.summaryCards}>
              <View style={[styles.summaryCard, { backgroundColor: '#1a3a2a' }]}>
                <Text style={[styles.summaryNumber, { color: Colors.success }]}>
                  {summaryStats.easy}
                </Text>
                <Text style={styles.summaryLabel}>Easy</Text>
              </View>
              <View style={[styles.summaryCard, { backgroundColor: '#2a2a1a' }]}>
                <Text style={[styles.summaryNumber, { color: Colors.warning }]}>
                  {summaryStats.medium}
                </Text>
                <Text style={styles.summaryLabel}>Medium</Text>
              </View>
              <View style={[styles.summaryCard, { backgroundColor: '#3a1a1a' }]}>
                <Text style={[styles.summaryNumber, { color: Colors.error }]}>
                  {summaryStats.hard}
                </Text>
                <Text style={styles.summaryLabel}>Hard</Text>
              </View>
            </View>

            <View style={styles.reviewedList}>
              {reviewTechniques.map((tech) => {
                const rating = scores[tech.id];
                return (
                  <View key={tech.id} style={styles.reviewedItem}>
                    <View style={styles.reviewedInfo}>
                      <Text style={styles.reviewedName}>{tech.name}</Text>
                      <Text style={styles.reviewedPos}>{getPositionLabel(tech.position)}</Text>
                    </View>
                    <View
                      style={[
                        styles.ratingBadge,
                        rating === 'easy' && { backgroundColor: '#1a3a2a' },
                        rating === 'medium' && { backgroundColor: '#2a2a1a' },
                        rating === 'hard' && { backgroundColor: '#3a1a1a' },
                      ]}
                    >
                      <Text
                        style={[
                          styles.ratingBadgeText,
                          rating === 'easy' && { color: Colors.success },
                          rating === 'medium' && { color: Colors.warning },
                          rating === 'hard' && { color: Colors.error },
                        ]}
                      >
                        {rating?.toUpperCase()}
                      </Text>
                    </View>
                  </View>
                );
              })}
            </View>

            <TouchableOpacity
              style={styles.doneBtn}
              onPress={() => router.back()}
            >
              <Text style={styles.doneBtnText}>Done</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Stack.Screen options={{ headerShown: false }} />
      <View style={[styles.reviewContainer, { paddingTop: insets.top }]}>
        <View style={styles.reviewHeader}>
          <TouchableOpacity onPress={() => router.back()} style={styles.closeBtn}>
            <X color={Colors.gray300} size={24} />
          </TouchableOpacity>
          <Text style={styles.reviewProgress}>
            {currentIndex + 1} / {reviewTechniques.length}
          </Text>
          <View style={{ width: 40 }} />
        </View>

        <View style={styles.progressDots}>
          {reviewTechniques.map((_, i) => (
            <View
              key={i}
              style={[
                styles.progressDot,
                i < currentIndex && styles.progressDotDone,
                i === currentIndex && styles.progressDotActive,
              ]}
            />
          ))}
        </View>

        <Animated.View
          style={[
            styles.cardContainer,
            { opacity: fadeAnim, transform: [{ translateX: slideAnim }] },
          ]}
        >
          <View style={styles.flashcard}>
            <View style={styles.flashcardHeader}>
              <View style={styles.positionBadge}>
                <Text style={styles.positionBadgeText}>
                  {getPositionLabel(currentTechnique?.position || '')}
                </Text>
              </View>
              <View style={styles.recallIndicator}>
                <Text style={styles.recallLabel}>Recall</Text>
                <View style={styles.recallBarSmall}>
                  <View
                    style={[
                      styles.recallFillSmall,
                      { width: `${currentTechnique?.recallScore || 0}%` },
                      (currentTechnique?.recallScore || 0) > 70 && { backgroundColor: Colors.success },
                      (currentTechnique?.recallScore || 0) < 40 && { backgroundColor: Colors.error },
                    ]}
                  />
                </View>
              </View>
            </View>

            <Text style={styles.flashcardTitle}>{currentTechnique?.name}</Text>
            <Text style={styles.flashcardPrompt}>
              Mentally walk through this technique step by step...
            </Text>

            {!revealed ? (
              <TouchableOpacity
                style={styles.revealBtn}
                onPress={handleReveal}
                activeOpacity={0.85}
              >
                <Eye color={Colors.navy} size={22} />
                <Text style={styles.revealBtnText}>Reveal Notes</Text>
              </TouchableOpacity>
            ) : (
              <Animated.View
                style={[
                  styles.notesSection,
                  {
                    opacity: flipAnim,
                    transform: [
                      {
                        translateY: flipAnim.interpolate({
                          inputRange: [0, 1],
                          outputRange: [20, 0],
                        }),
                      },
                    ],
                  },
                ]}
              >
                <View style={styles.notesCard}>
                  <Text style={styles.notesLabel}>Your Notes</Text>
                  <Text style={styles.notesText}>
                    {currentTechnique?.notes || 'No notes added yet for this technique.'}
                  </Text>
                </View>
                <View style={styles.techMeta}>
                  <Text style={styles.techMetaText}>
                    Logged {currentTechnique?.timesLogged || 0}× · Type: {currentTechnique?.type}
                  </Text>
                </View>
              </Animated.View>
            )}
          </View>

          {revealed && (
            <View style={styles.ratingSection}>
              <Text style={styles.ratingTitle}>How was your recall?</Text>
              <View style={styles.ratingButtons}>
                <TouchableOpacity
                  style={[styles.rateBtn, styles.rateBtnHard]}
                  onPress={() => handleRate('hard')}
                >
                  <Text style={[styles.rateBtnText, { color: Colors.error }]}>Hard</Text>
                  <Text style={styles.rateBtnSub}>Review sooner</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.rateBtn, styles.rateBtnMedium]}
                  onPress={() => handleRate('medium')}
                >
                  <Text style={[styles.rateBtnText, { color: Colors.warning }]}>Medium</Text>
                  <Text style={styles.rateBtnSub}>Keep pace</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.rateBtn, styles.rateBtnEasy]}
                  onPress={() => handleRate('easy')}
                >
                  <Text style={[styles.rateBtnText, { color: Colors.success }]}>Easy</Text>
                  <Text style={styles.rateBtnSub}>Review later</Text>
                </TouchableOpacity>
              </View>
            </View>
          )}
        </Animated.View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.navy,
  },
  emptyContainer: {
    flex: 1,
  },
  emptyHeader: {
    paddingHorizontal: 20,
    paddingVertical: 12,
  },
  emptyContent: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 40,
    gap: 12,
  },
  emptyTitle: {
    color: Colors.offWhite,
    fontSize: 22,
    fontWeight: '700' as const,
    marginTop: 8,
  },
  emptyText: {
    color: Colors.gray300,
    fontSize: 15,
    textAlign: 'center' as const,
    lineHeight: 22,
  },
  emptyBtn: {
    backgroundColor: Colors.gold,
    paddingHorizontal: 32,
    paddingVertical: 14,
    borderRadius: 24,
    marginTop: 16,
  },
  emptyBtnText: {
    color: Colors.navy,
    fontSize: 16,
    fontWeight: '700' as const,
  },
  reviewContainer: {
    flex: 1,
    paddingHorizontal: 20,
  },
  reviewHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 12,
  },
  closeBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: Colors.card,
    alignItems: 'center',
    justifyContent: 'center',
  },
  reviewProgress: {
    color: Colors.gold,
    fontSize: 16,
    fontWeight: '700' as const,
  },
  progressDots: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 8,
    marginBottom: 24,
  },
  progressDot: {
    width: 32,
    height: 4,
    borderRadius: 2,
    backgroundColor: Colors.navyLight,
  },
  progressDotDone: {
    backgroundColor: Colors.gold,
  },
  progressDotActive: {
    backgroundColor: Colors.gold,
    width: 48,
  },
  cardContainer: {
    flex: 1,
  },
  flashcard: {
    backgroundColor: Colors.card,
    borderRadius: 20,
    padding: 24,
    borderWidth: 1,
    borderColor: Colors.cardBorder,
  },
  flashcardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  positionBadge: {
    backgroundColor: Colors.navyLight,
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: Colors.cardBorder,
  },
  positionBadgeText: {
    color: Colors.gold,
    fontSize: 13,
    fontWeight: '600' as const,
  },
  recallIndicator: {
    alignItems: 'flex-end' as const,
    gap: 4,
  },
  recallLabel: {
    color: Colors.gray400,
    fontSize: 11,
    fontWeight: '600' as const,
  },
  recallBarSmall: {
    width: 60,
    height: 4,
    backgroundColor: Colors.navyLight,
    borderRadius: 2,
    overflow: 'hidden',
  },
  recallFillSmall: {
    height: '100%',
    backgroundColor: Colors.gold,
    borderRadius: 2,
  },
  flashcardTitle: {
    color: Colors.offWhite,
    fontSize: 28,
    fontWeight: '800' as const,
    marginBottom: 12,
  },
  flashcardPrompt: {
    color: Colors.gray300,
    fontSize: 15,
    lineHeight: 22,
    marginBottom: 24,
  },
  revealBtn: {
    flexDirection: 'row',
    backgroundColor: Colors.gold,
    borderRadius: 16,
    padding: 18,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
  },
  revealBtnText: {
    color: Colors.navy,
    fontSize: 17,
    fontWeight: '700' as const,
  },
  notesSection: {
    gap: 12,
  },
  notesCard: {
    backgroundColor: Colors.navyLight,
    borderRadius: 14,
    padding: 16,
    gap: 8,
  },
  notesLabel: {
    color: Colors.gold,
    fontSize: 12,
    fontWeight: '700' as const,
    textTransform: 'uppercase' as const,
    letterSpacing: 0.5,
  },
  notesText: {
    color: Colors.offWhite,
    fontSize: 15,
    lineHeight: 22,
  },
  techMeta: {
    alignItems: 'center',
  },
  techMetaText: {
    color: Colors.gray400,
    fontSize: 12,
  },
  ratingSection: {
    marginTop: 24,
    gap: 14,
  },
  ratingTitle: {
    color: Colors.offWhite,
    fontSize: 17,
    fontWeight: '700' as const,
    textAlign: 'center' as const,
  },
  ratingButtons: {
    flexDirection: 'row',
    gap: 10,
  },
  rateBtn: {
    flex: 1,
    borderRadius: 14,
    padding: 16,
    alignItems: 'center',
    gap: 4,
    borderWidth: 1,
  },
  rateBtnHard: {
    backgroundColor: '#3a1a1a',
    borderColor: '#5a2020',
  },
  rateBtnMedium: {
    backgroundColor: '#2a2a1a',
    borderColor: '#4a4a20',
  },
  rateBtnEasy: {
    backgroundColor: '#1a3a2a',
    borderColor: '#205a30',
  },
  rateBtnText: {
    fontSize: 16,
    fontWeight: '700' as const,
  },
  rateBtnSub: {
    color: Colors.gray400,
    fontSize: 11,
  },
  finishedContainer: {
    flex: 1,
  },
  finishedContent: {
    flex: 1,
    paddingHorizontal: 20,
    paddingTop: 40,
    alignItems: 'center',
  },
  finishedIcon: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: Colors.gold,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 20,
  },
  finishedTitle: {
    color: Colors.offWhite,
    fontSize: 28,
    fontWeight: '800' as const,
  },
  finishedSubtitle: {
    color: Colors.gray300,
    fontSize: 15,
    marginTop: 4,
    marginBottom: 28,
  },
  summaryCards: {
    flexDirection: 'row',
    gap: 10,
    width: '100%',
    marginBottom: 28,
  },
  summaryCard: {
    flex: 1,
    borderRadius: 14,
    padding: 16,
    alignItems: 'center',
    gap: 4,
  },
  summaryNumber: {
    fontSize: 28,
    fontWeight: '800' as const,
  },
  summaryLabel: {
    color: Colors.gray300,
    fontSize: 12,
    fontWeight: '600' as const,
  },
  reviewedList: {
    width: '100%',
    gap: 8,
    marginBottom: 28,
  },
  reviewedItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: Colors.card,
    borderRadius: 12,
    padding: 14,
    borderWidth: 1,
    borderColor: Colors.cardBorder,
  },
  reviewedInfo: {
    flex: 1,
    gap: 3,
  },
  reviewedName: {
    color: Colors.offWhite,
    fontSize: 15,
    fontWeight: '600' as const,
  },
  reviewedPos: {
    color: Colors.gray400,
    fontSize: 12,
  },
  ratingBadge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
  },
  ratingBadgeText: {
    fontSize: 11,
    fontWeight: '700' as const,
    letterSpacing: 0.5,
  },
  doneBtn: {
    backgroundColor: Colors.gold,
    paddingHorizontal: 48,
    paddingVertical: 16,
    borderRadius: 28,
  },
  doneBtnText: {
    color: Colors.navy,
    fontSize: 17,
    fontWeight: '700' as const,
  },
});
