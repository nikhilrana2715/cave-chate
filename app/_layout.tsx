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

  // Web font cleanup effect
  useEffect(() => {
    if (Platform.OS === 'web' && typeof document !== 'undefined') {
      const fixFontRules = () => {
        try {
          for (let i = 0; i < document.styleSheets.length; i++) {
            const sheet = document.styleSheets[i];
            try {
              const rules = sheet.cssRules || [];
              for (let j = rules.length - 1; j >= 0; j--) {
                const rule = rules[j];
                if (rule.cssText && rule.cssText.indexOf('/assets/node_modules/@expo/vector-icons') !== -1) {
                  sheet.deleteRule(j);
                }
              }
            } catch (e) {}
          }
        } catch (e) {}

        if (!document.getElementById('override-vector-icons-cdn-final')) {
          const style = document.createElement('style');
          style.id = 'override-vector-icons-cdn-final';
          style.textContent = '@font-face { font-family: "material-community"; src: url("https://cdn.jsdelivr.net/npm/@mdi/font@7.4.47/fonts/materialdesignicons-webfont.woff2") format("woff2"), url("https://cdn.jsdelivr.net/npm/@mdi/font@7.4.47/fonts/materialdesignicons-webfont.ttf") format("truetype"); font-weight: normal; font-style: normal; } @font-face { font-family: "MaterialCommunityIcons"; src: url("https://cdn.jsdelivr.net/npm/@mdi/font@7.4.47/fonts/materialdesignicons-webfont.woff2") format("woff2"), url("https://cdn.jsdelivr.net/npm/@mdi/font@7.4.47/fonts/materialdesignicons-webfont.ttf") format("truetype"); font-weight: normal; font-style: normal; }';
          document.head.appendChild(style);
        }
      };

      fixFontRules();
      const timer = setTimeout(fixFontRules, 200);
      return () => clearTimeout(timer);
    }
  }, []);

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
