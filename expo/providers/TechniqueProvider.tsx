import { useEffect, useState, useCallback, useMemo } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import createContextHook from '@nkzw/create-context-hook';
import { Technique, Position, TechniqueType, RecallRating, ReviewSession } from '@/types';
import { generateId } from '@/utils/helpers';

const TECHNIQUES_KEY = 'rollwise_techniques';
const REVIEWS_KEY = 'rollwise_reviews';

export const [TechniqueProvider, useTechniques] = createContextHook(() => {
  const [techniques, setTechniques] = useState<Technique[]>([]);
  const [reviewSessions, setReviewSessions] = useState<ReviewSession[]>([]);
  const queryClient = useQueryClient();

  const techniquesQuery = useQuery({
    queryKey: ['techniques'],
    queryFn: async () => {
      const stored = await AsyncStorage.getItem(TECHNIQUES_KEY);
      return stored ? (JSON.parse(stored) as Technique[]) : [];
    },
  });

  const reviewsQuery = useQuery({
    queryKey: ['reviews'],
    queryFn: async () => {
      const stored = await AsyncStorage.getItem(REVIEWS_KEY);
      return stored ? (JSON.parse(stored) as ReviewSession[]) : [];
    },
  });

  const saveTechMutation = useMutation({
    mutationFn: async (updated: Technique[]) => {
      await AsyncStorage.setItem(TECHNIQUES_KEY, JSON.stringify(updated));
      return updated;
    },
    onSuccess: (data) => {
      queryClient.setQueryData(['techniques'], data);
    },
  });

  const saveReviewMutation = useMutation({
    mutationFn: async (updated: ReviewSession[]) => {
      await AsyncStorage.setItem(REVIEWS_KEY, JSON.stringify(updated));
      return updated;
    },
    onSuccess: (data) => {
      queryClient.setQueryData(['reviews'], data);
    },
  });

  useEffect(() => {
    if (techniquesQuery.data) setTechniques(techniquesQuery.data);
  }, [techniquesQuery.data]);

  useEffect(() => {
    if (reviewsQuery.data) setReviewSessions(reviewsQuery.data);
  }, [reviewsQuery.data]);

  const addTechnique = useCallback((data: {
    name: string;
    position: Position;
    type: TechniqueType;
    sessionId?: string;
  }) => {
    const existing = techniques.find(
      (t) => t.name.toLowerCase() === data.name.toLowerCase()
    );
    if (existing) {
      const updated = techniques.map((t) =>
        t.id === existing.id
          ? {
              ...t,
              timesLogged: t.timesLogged + 1,
              lastLogged: new Date().toISOString(),
              linkedSessionIds: data.sessionId
                ? [...t.linkedSessionIds, data.sessionId]
                : t.linkedSessionIds,
            }
          : t
      );
      setTechniques(updated);
      saveTechMutation.mutate(updated);
      return existing;
    }

    const newTech: Technique = {
      id: generateId(),
      name: data.name,
      position: data.position,
      type: data.type,
      notes: '',
      videoUrl: '',
      timesLogged: 1,
      firstLogged: new Date().toISOString(),
      lastLogged: new Date().toISOString(),
      linkedSessionIds: data.sessionId ? [data.sessionId] : [],
      recallScore: 50,
      lastReviewed: '',
    };
    const updated = [newTech, ...techniques];
    setTechniques(updated);
    saveTechMutation.mutate(updated);
    return newTech;
  }, [techniques, saveTechMutation]);

  const updateTechnique = useCallback((id: string, updates: Partial<Technique>) => {
    const updated = techniques.map((t) => (t.id === id ? { ...t, ...updates } : t));
    setTechniques(updated);
    saveTechMutation.mutate(updated);
  }, [techniques, saveTechMutation]);

  const getReviewTechniques = useCallback((count: number = 5): Technique[] => {
    if (techniques.length === 0) return [];
    const sorted = [...techniques].sort((a, b) => {
      if (a.recallScore !== b.recallScore) return a.recallScore - b.recallScore;
      if (!a.lastReviewed) return -1;
      if (!b.lastReviewed) return 1;
      return a.lastReviewed.localeCompare(b.lastReviewed);
    });

    const positions = new Set<string>();
    const selected: Technique[] = [];
    for (const tech of sorted) {
      if (selected.length >= count) break;
      if (!positions.has(tech.position) || selected.length >= sorted.length - 1) {
        selected.push(tech);
        positions.add(tech.position);
      }
    }

    if (selected.length < count) {
      for (const tech of sorted) {
        if (selected.length >= count) break;
        if (!selected.find((s) => s.id === tech.id)) {
          selected.push(tech);
        }
      }
    }

    return selected.slice(0, count);
  }, [techniques]);

  const recordReview = useCallback((scores: Record<string, RecallRating>) => {
    const updatedTechniques = techniques.map((t) => {
      const rating = scores[t.id];
      if (!rating) return t;
      let newScore = t.recallScore;
      if (rating === 'easy') newScore = Math.min(100, newScore + 15);
      else if (rating === 'medium') newScore = Math.min(100, newScore + 5);
      else newScore = Math.max(0, newScore - 10);
      return { ...t, recallScore: newScore, lastReviewed: new Date().toISOString() };
    });
    setTechniques(updatedTechniques);
    saveTechMutation.mutate(updatedTechniques);

    const review: ReviewSession = {
      id: generateId(),
      date: new Date().toISOString(),
      techniquesReviewed: Object.keys(scores),
      scores,
    };
    const updatedReviews = [review, ...reviewSessions];
    setReviewSessions(updatedReviews);
    saveReviewMutation.mutate(updatedReviews);
  }, [techniques, reviewSessions, saveTechMutation, saveReviewMutation]);

  return useMemo(() => ({
    techniques,
    reviewSessions,
    addTechnique,
    updateTechnique,
    getReviewTechniques,
    recordReview,
    isLoading: techniquesQuery.isLoading,
  }), [techniques, reviewSessions, addTechnique, updateTechnique, getReviewTechniques, recordReview, techniquesQuery.isLoading]);
});
