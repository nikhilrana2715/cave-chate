// ============================================================
// MRS Chat — Auth Layout
// Stack navigator for login/register screens
// ============================================================

import React from 'react';
import { Stack, Slot } from 'expo-router';
import { Platform } from 'react-native';
import { theme } from '@/constants/theme';

export default function AuthLayout() {
  if (Platform.OS === 'web') {
    return <Slot />;
  }

  return (
    <Stack
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: theme.colors.background.primary },
        animation: 'slide_from_right',
      }}
    >
      <Stack.Screen name="login" />
      <Stack.Screen name="register" />
    </Stack>
  );
}
