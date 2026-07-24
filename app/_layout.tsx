// ============================================================
// MRS Chat — Root Layout
// Auth state listener + navigation guard
// ============================================================

import React, { useEffect } from 'react';
import { Stack, Slot, useRouter, useSegments } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { View, StyleSheet, Platform } from 'react-native';
import { useAuthStore } from '@/stores/authStore';
import { useChatStore } from '@/stores/chatStore';
import { useCallStore } from '@/stores/callStore';
import LoadingOverlay from '@/components/common/LoadingOverlay';
import OfflineBanner from '@/components/common/OfflineBanner';
import * as Font from 'expo-font';
import { useFonts } from 'expo-font';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { theme } from '@/constants/theme';

const MDI_CDN_URL = 'https://cdn.jsdelivr.net/npm/@mdi/font@7.4.47/fonts/materialdesignicons-webfont.ttf';

const fontConfig = Platform.OS === 'web'
  ? {
      'material-community': MDI_CDN_URL,
      'MaterialCommunityIcons': MDI_CDN_URL,
      'Material Design Icons': MDI_CDN_URL,
    }
  : MaterialCommunityIcons.font;

if (Platform.OS === 'web') {
  try {
    (MaterialCommunityIcons as any).font = fontConfig;
    (MaterialCommunityIcons as any).loadFont = () => Font.loadAsync(fontConfig);
  } catch (e) {
    // Ignore read-only errors if any
  }
}

export default function RootLayout() {
  const [fontsLoaded] = useFonts(fontConfig);

  const { isInitialized, isLoading, user, initializeAuth } = useAuthStore();
  const { subscribeToRooms, cleanup } = useChatStore();
  
  const segments = useSegments();
  const router = useRouter();

  // Auth initialization
  useEffect(() => {
    const unsubscribe = initializeAuth();
    return () => {
      unsubscribe();
      cleanup();
    };
  }, []);

  // Subscribe to chat rooms and call logs when user is authenticated
  useEffect(() => {
    if (user) {
      subscribeToRooms(user.uid);
      useCallStore.getState().subscribe(user.uid);
    } else {
      useCallStore.getState().unsubscribe();
    }
  }, [user?.uid]);

  // Route redirection guard
  useEffect(() => {
    if (!isInitialized) return;

    const inAuthGroup = segments[0] === '(auth)';

    if (!user && !inAuthGroup) {
      // Redirect to login if not authenticated
      router.replace('/(auth)/login');
    } else if (user && inAuthGroup) {
      // Redirect to main app if authenticated
      router.replace('/(main)');
    }
  }, [user, segments, isInitialized]);

  if (!isInitialized || !fontsLoaded) {
    return (
      <View style={styles.loadingContainer}>
        <StatusBar style="light" />
        <LoadingOverlay visible message="Starting click Chat..." />
      </View>
    );
  }

  // On web, use Slot to avoid react-native-screens Symbol crash
  if (Platform.OS === 'web') {
    return (
      <View style={styles.webContainer}>
        <StatusBar style="light" />
        <OfflineBanner />
        <Slot />
      </View>
    );
  }

  return (
    <>
      <StatusBar style="light" />
      <OfflineBanner />
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: theme.colors.background.primary },
          animation: 'fade',
        }}
      >
        {user ? (
          <>
            <Stack.Screen name="(main)" />
          </>
        ) : (
          <>
            <Stack.Screen name="(auth)" />
          </>
        )}
      </Stack>
    </>
  );
}

const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    backgroundColor: theme.colors.background.primary,
  },
  webContainer: {
    flex: 1,
    backgroundColor: theme.colors.background.primary,
  },
});
