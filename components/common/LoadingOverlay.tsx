// ============================================================
// MRS Chat — LoadingOverlay Component
// Full-screen glass loading overlay with animated spinner
// ============================================================

import React from 'react';
import {
  StyleSheet,
  View,
  Text,
  ActivityIndicator,
  Platform,
} from 'react-native';
import Animated, { FadeIn, FadeOut } from 'react-native-reanimated';
import { BlurView } from 'expo-blur';
import { theme } from '@/constants/theme';

interface LoadingOverlayProps {
  visible: boolean;
  message?: string;
}

export default function LoadingOverlay({
  visible,
  message = 'Loading...',
}: LoadingOverlayProps) {
  if (!visible) return null;

  return (
    <Animated.View
      entering={FadeIn.duration(200)}
      exiting={FadeOut.duration(200)}
      style={styles.overlay}
    >
      {Platform.OS !== 'web' && (
        <BlurView
          intensity={30}
          tint="dark"
          style={StyleSheet.absoluteFill}
        />
      )}

      <View
        style={[
          styles.card,
          Platform.OS === 'web' && ({
            backdropFilter: 'blur(30px)',
            WebkitBackdropFilter: 'blur(30px)',
          } as any),
        ]}
      >
        <ActivityIndicator
          size="large"
          color={theme.colors.accent.primaryLight}
        />
        <Text style={styles.message}>{message}</Text>
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  overlay: {
    ...StyleSheet.absoluteFill,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 1000,
  },
  card: {
    backgroundColor: theme.colors.glass.backgroundLight,
    borderRadius: theme.borderRadius.xl,
    borderWidth: 1,
    borderColor: theme.colors.glass.border,
    padding: theme.spacing['2xl'],
    alignItems: 'center',
    gap: theme.spacing.base,
    minWidth: 160,
    ...theme.shadows.lg,
  },
  message: {
    fontSize: theme.typography.sizes.sm,
    color: theme.colors.text.secondary,
    fontWeight: '500',
  },
});
