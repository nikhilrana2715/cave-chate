// ============================================================
// MRS Chat — GlassCard Component
// Frosted glass container with blur, transparency, and glow
// ============================================================

import React from 'react';
import {
  StyleSheet,
  View,
  ViewStyle,
  StyleProp,
  Platform,
} from 'react-native';
import { BlurView } from 'expo-blur';
import { theme } from '@/constants/theme';

interface GlassCardProps {
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
  intensity?: 'light' | 'medium' | 'heavy';
  borderGlow?: boolean;
  noPadding?: boolean;
}

export default function GlassCard({
  children,
  style,
  intensity = 'medium',
  borderGlow = false,
  noPadding = false,
}: GlassCardProps) {
  const blurAmount = theme.glass.blur[intensity];
  const bgOpacity = theme.glass.opacity[intensity];

  // Web uses CSS backdrop-filter
  if (Platform.OS === 'web') {
    return (
      <View
        style={[
          styles.container,
          {
            backgroundColor: `rgba(255, 255, 255, ${bgOpacity})`,
            // @ts-ignore - Web-only CSS property
            backdropFilter: `blur(${blurAmount}px)`,
            WebkitBackdropFilter: `blur(${blurAmount}px)`,
          },
          borderGlow && styles.borderGlow,
          noPadding && styles.noPadding,
          style,
        ]}
      >
        {children}
      </View>
    );
  }

  // Native uses BlurView
  return (
    <View
      style={[
        styles.container,
        borderGlow && styles.borderGlow,
        noPadding && styles.noPadding,
        style,
      ]}
    >
      <BlurView
        intensity={blurAmount}
        tint="dark"
        style={StyleSheet.absoluteFill}
      />
      <View
        style={[
          StyleSheet.absoluteFill,
          { backgroundColor: `rgba(255, 255, 255, ${bgOpacity})` },
        ]}
      />
      <View style={[styles.content, noPadding && styles.noPadding]}>
        {children}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    borderRadius: theme.borderRadius.xl,
    borderWidth: 1,
    borderColor: theme.colors.glass.border,
    overflow: 'hidden',
    padding: theme.spacing.lg,
    ...theme.shadows.md,
  },
  content: {
    padding: theme.spacing.lg,
  },
  noPadding: {
    padding: 0,
  },
  borderGlow: {
    borderColor: theme.colors.glass.borderLight,
    ...theme.shadows.glow,
  },
});
