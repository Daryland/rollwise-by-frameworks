import { useEffect, useState, useCallback, useMemo } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import createContextHook from '@nkzw/create-context-hook';
import { UserProfile, BeltLevel } from '@/types';

const STORAGE_KEY = 'rollwise_user';

const defaultUser: UserProfile = {
  id: '',
  username: '',
  email: '',
  belt: 'white',
  stripes: 0,
  gym: '',
  bio: '',
  profilePhoto: '',
  isPublic: true,
  onboardingComplete: false,
  createdAt: '',
  notificationsEnabled: false,
};

export const [UserProvider, useUser] = createContextHook(() => {
  const [user, setUser] = useState<UserProfile>(defaultUser);
  const queryClient = useQueryClient();

  const userQuery = useQuery({
    queryKey: ['user'],
    queryFn: async () => {
      const stored = await AsyncStorage.getItem(STORAGE_KEY);
      if (stored) {
        return JSON.parse(stored) as UserProfile;
      }
      return defaultUser;
    },
  });

  const saveMutation = useMutation({
    mutationFn: async (updated: UserProfile) => {
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
      return updated;
    },
    onSuccess: (data) => {
      queryClient.setQueryData(['user'], data);
    },
  });

  useEffect(() => {
    if (userQuery.data) {
      setUser(userQuery.data);
    }
  }, [userQuery.data]);

  const updateUser = useCallback((updates: Partial<UserProfile>) => {
    setUser((prev) => {
      const updated = { ...prev, ...updates };
      saveMutation.mutate(updated);
      return updated;
    });
  }, [saveMutation]);

  const completeOnboarding = useCallback((data: {
    username: string;
    belt: BeltLevel;
    stripes: number;
    gym: string;
  }) => {
    setUser((prev) => {
      const updated: UserProfile = {
        ...prev,
        ...data,
        id: Date.now().toString(36),
        onboardingComplete: true,
        createdAt: new Date().toISOString(),
      };
      saveMutation.mutate(updated);
      return updated;
    });
  }, [saveMutation]);

  const resetUser = useCallback(async () => {
    await AsyncStorage.removeItem(STORAGE_KEY);
    setUser(defaultUser);
    queryClient.setQueryData(['user'], defaultUser);
  }, [queryClient]);

  return useMemo(() => ({
    user,
    updateUser,
    completeOnboarding,
    resetUser,
    isLoading: userQuery.isLoading,
  }), [user, updateUser, completeOnboarding, resetUser, userQuery.isLoading]);
});
