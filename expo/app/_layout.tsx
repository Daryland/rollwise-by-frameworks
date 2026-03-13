import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Stack } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import React, { useEffect } from "react";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { StatusBar } from "expo-status-bar";
import { UserProvider } from "@/providers/UserProvider";
import { SessionProvider } from "@/providers/SessionProvider";
import { TechniqueProvider } from "@/providers/TechniqueProvider";
import Colors from "@/constants/colors";

void SplashScreen.preventAutoHideAsync();

const queryClient = new QueryClient();

function RootLayoutNav() {
  return (
    <Stack
      screenOptions={{
        headerBackTitle: "Back",
        headerStyle: { backgroundColor: Colors.navy },
        headerTintColor: Colors.offWhite,
        contentStyle: { backgroundColor: Colors.navy },
      }}
    >
      <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
      <Stack.Screen
        name="onboarding"
        options={{ headerShown: false, presentation: "fullScreenModal", gestureEnabled: false }}
      />
      <Stack.Screen
        name="log-session"
        options={{ presentation: "modal", headerShown: false }}
      />
      <Stack.Screen
        name="session-detail"
        options={{ title: "Session Details" }}
      />
      <Stack.Screen
        name="technique-detail"
        options={{ title: "Technique" }}
      />
    </Stack>
  );
}

export default function RootLayout() {
  useEffect(() => {
    void SplashScreen.hideAsync();
  }, []);

  return (
    <QueryClientProvider client={queryClient}>
      <GestureHandlerRootView style={{ flex: 1 }}>
        <UserProvider>
          <SessionProvider>
            <TechniqueProvider>
              <StatusBar style="light" />
              <RootLayoutNav />
            </TechniqueProvider>
          </SessionProvider>
        </UserProvider>
      </GestureHandlerRootView>
    </QueryClientProvider>
  );
}
