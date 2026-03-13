import { useEffect, useState, useCallback, useMemo } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import createContextHook from '@nkzw/create-context-hook';
import { Session } from '@/types';
import { generateId, calculateStreak, getToday } from '@/utils/helpers';

const STORAGE_KEY = 'rollwise_sessions';

export const [SessionProvider, useSessions] = createContextHook(() => {
  const [sessions, setSessions] = useState<Session[]>([]);
  const queryClient = useQueryClient();

  const sessionsQuery = useQuery({
    queryKey: ['sessions'],
    queryFn: async () => {
      const stored = await AsyncStorage.getItem(STORAGE_KEY);
      return stored ? (JSON.parse(stored) as Session[]) : [];
    },
  });

  const saveMutation = useMutation({
    mutationFn: async (updated: Session[]) => {
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
      return updated;
    },
    onSuccess: (data) => {
      queryClient.setQueryData(['sessions'], data);
    },
  });

  useEffect(() => {
    if (sessionsQuery.data) {
      setSessions(sessionsQuery.data);
    }
  }, [sessionsQuery.data]);

  const addSession = useCallback((sessionData: Omit<Session, 'id' | 'createdAt'>) => {
    const newSession: Session = {
      ...sessionData,
      id: generateId(),
      createdAt: new Date().toISOString(),
    };
    setSessions((prev) => {
      const updated = [newSession, ...prev];
      saveMutation.mutate(updated);
      return updated;
    });
    return newSession;
  }, [saveMutation]);

  const updateSession = useCallback((id: string, updates: Partial<Session>) => {
    setSessions((prev) => {
      const updated = prev.map((s) => (s.id === id ? { ...s, ...updates } : s));
      saveMutation.mutate(updated);
      return updated;
    });
  }, [saveMutation]);

  const deleteSession = useCallback((id: string) => {
    setSessions((prev) => {
      const updated = prev.filter((s) => s.id !== id);
      saveMutation.mutate(updated);
      return updated;
    });
  }, [saveMutation]);

  const publishedSessions = useMemo(
    () => sessions.filter((s) => !s.isDraft),
    [sessions]
  );

  const streak = useMemo(() => calculateStreak(sessions), [sessions]);

  const totalMatTime = useMemo(
    () => publishedSessions.reduce((acc, s) => acc + s.duration, 0),
    [publishedSessions]
  );

  const todaySessions = useMemo(
    () => publishedSessions.filter((s) => s.date === getToday()),
    [publishedSessions]
  );

  const recentSessions = useMemo(
    () => publishedSessions.slice(0, 3),
    [publishedSessions]
  );

  return useMemo(() => ({
    sessions,
    publishedSessions,
    addSession,
    updateSession,
    deleteSession,
    streak,
    totalMatTime,
    todaySessions,
    recentSessions,
    isLoading: sessionsQuery.isLoading,
  }), [sessions, publishedSessions, addSession, updateSession, deleteSession, streak, totalMatTime, todaySessions, recentSessions, sessionsQuery.isLoading]);
});
