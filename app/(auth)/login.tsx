// ============================================================
// MRS Chat — Login Screen
// Glassmorphism login with animated background
// ============================================================

import React, { useState } from 'react';
import {
  StyleSheet,
  View,
  Text,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Pressable,
} from 'react-native';
import Animated, { FadeInDown, FadeInUp } from 'react-native-reanimated';
import { router } from 'expo-router';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import AnimatedBackground from '@/components/ui/AnimatedBackground';
import GlassCard from '@/components/ui/GlassCard';
import GlassInput from '@/components/ui/GlassInput';
import GlassButton from '@/components/ui/GlassButton';
import { useAuthStore } from '@/stores/authStore';
import { theme } from '@/constants/theme';

export default function LoginScreen() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const { login, isLoading, error, clearError } = useAuthStore();

  const handleLogin = async () => {
    if (!email.trim() || !password.trim()) return;
    try {
      await login(email.trim(), password);
    } catch {
      // Error is handled by the store
    }
  };

  return (
    <View style={styles.container}>
      <AnimatedBackground variant="auth" />

      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.keyboardView}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {/* Logo & Title */}
          <Animated.View
            entering={FadeInDown.delay(200).duration(600).springify()}
            style={styles.header}
          >
            <View style={styles.logoContainer}>
              <MaterialCommunityIcons
                name="chat-processing"
                size={44}
                color={theme.colors.accent.primaryLight}
              />
            </View>
            <Text style={styles.title}>click Chat</Text>
            <Text style={styles.subtitle}>
              Connect instantly. Chat securely.
            </Text>
          </Animated.View>

          {/* Login Card */}
          <Animated.View
            entering={FadeInUp.delay(400).duration(600).springify()}
          >
            <GlassCard borderGlow style={styles.card}>
              <Text style={styles.cardTitle}>Welcome Back</Text>
              <Text style={styles.cardSubtitle}>
                Sign in to continue your conversations
              </Text>

              {error && (
                <Animated.View
                  entering={FadeInDown.duration(300)}
                  style={styles.errorBanner}
                >
                  <MaterialCommunityIcons
                    name="alert-circle"
                    size={18}
                    color={theme.colors.error}
                  />
                  <Text style={styles.errorText}>{error}</Text>
                  <Pressable onPress={clearError}>
                    <MaterialCommunityIcons
                      name="close"
                      size={16}
                      color={theme.colors.text.muted}
                    />
                  </Pressable>
                </Animated.View>
              )}

              <GlassInput
                label="Email"
                icon="email-outline"
                placeholder="Enter your email"
                value={email}
                onChangeText={(text) => {
                  setEmail(text);
                  if (error) clearError();
                }}
                keyboardType="email-address"
                autoCapitalize="none"
                autoCorrect={false}
              />

              <GlassInput
                label="Password"
                icon="lock-outline"
                placeholder="Enter your password"
                value={password}
                onChangeText={(text) => {
                  setPassword(text);
                  if (error) clearError();
                }}
                secureTextEntry={!showPassword}
              />

              <GlassButton
                title="Sign In"
                onPress={handleLogin}
                loading={isLoading}
                disabled={!email.trim() || !password.trim()}
                fullWidth
                size="lg"
                icon="login"
              />

              <View style={styles.divider}>
                <View style={styles.dividerLine} />
                <Text style={styles.dividerText}>or</Text>
                <View style={styles.dividerLine} />
              </View>

              <Pressable
                onPress={() => router.push('/(auth)/register')}
                style={styles.switchLink}
              >
                <Text style={styles.switchText}>
                  Don&apos;t have an account?{' '}
                  <Text style={styles.switchTextAccent}>Create one</Text>
                </Text>
              </Pressable>
            </GlassCard>
          </Animated.View>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background.primary,
  },
  keyboardView: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: 'center',
    paddingHorizontal: theme.spacing.xl,
    paddingVertical: theme.spacing['3xl'],
  },
  header: {
    alignItems: 'center',
    marginBottom: theme.spacing['2xl'],
  },
  logoContainer: {
    width: 80,
    height: 80,
    borderRadius: 24,
    backgroundColor: 'rgba(124, 58, 237, 0.15)',
    borderWidth: 1,
    borderColor: 'rgba(124, 58, 237, 0.3)',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: theme.spacing.base,
    ...theme.shadows.glow,
  },
  title: {
    fontSize: theme.typography.sizes['3xl'],
    fontWeight: '800',
    color: theme.colors.text.primary,
    letterSpacing: -1,
  },
  subtitle: {
    fontSize: theme.typography.sizes.base,
    color: theme.colors.text.muted,
    marginTop: theme.spacing.xs,
  },
  card: {
    gap: theme.spacing.sm,
  },
  cardTitle: {
    fontSize: theme.typography.sizes.xl,
    fontWeight: '700',
    color: theme.colors.text.primary,
    marginBottom: 2,
  },
  cardSubtitle: {
    fontSize: theme.typography.sizes.sm,
    color: theme.colors.text.muted,
    marginBottom: theme.spacing.lg,
  },
  errorBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: theme.colors.errorLight,
    borderRadius: theme.borderRadius.md,
    padding: theme.spacing.md,
    marginBottom: theme.spacing.base,
    gap: theme.spacing.sm,
    borderWidth: 1,
    borderColor: 'rgba(239, 68, 68, 0.2)',
  },
  errorText: {
    flex: 1,
    fontSize: theme.typography.sizes.sm,
    color: theme.colors.error,
  },
  divider: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: theme.spacing.lg,
  },
  dividerLine: {
    flex: 1,
    height: StyleSheet.hairlineWidth,
    backgroundColor: theme.colors.glass.border,
  },
  dividerText: {
    fontSize: theme.typography.sizes.sm,
    color: theme.colors.text.muted,
    paddingHorizontal: theme.spacing.md,
  },
  switchLink: {
    alignItems: 'center',
    paddingVertical: theme.spacing.sm,
  },
  switchText: {
    fontSize: theme.typography.sizes.sm,
    color: theme.colors.text.secondary,
  },
  switchTextAccent: {
    color: theme.colors.accent.primaryLight,
    fontWeight: '600',
  },
});
