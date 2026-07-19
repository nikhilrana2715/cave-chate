// ============================================================
// MRS Chat — Register Screen
// Glassmorphism registration with animated background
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

export default function RegisterScreen() {
  const [displayName, setDisplayName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [localError, setLocalError] = useState('');
  const { register, isLoading, error, clearError } = useAuthStore();

  const handleRegister = async () => {
    setLocalError('');
    clearError();

    if (!displayName.trim()) {
      setLocalError('Please enter your name.');
      return;
    }
    if (!email.trim()) {
      setLocalError('Please enter your email.');
      return;
    }
    if (password.length < 6) {
      setLocalError('Password must be at least 6 characters.');
      return;
    }
    if (password !== confirmPassword) {
      setLocalError('Passwords do not match.');
      return;
    }

    try {
      await register(email.trim(), password, displayName.trim());
      // On success, the auth listener in root layout will redirect to main app
    } catch {
      // Error is handled by the store
    }
  };

  const displayError = localError || error;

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
                name="account-plus"
                size={44}
                color={theme.colors.accent.secondaryLight}
              />
            </View>
            <Text style={styles.title}>Join click Chat</Text>
            <Text style={styles.subtitle}>
              Create your account to get started
            </Text>
          </Animated.View>

          {/* Register Card */}
          <Animated.View
            entering={FadeInUp.delay(400).duration(600).springify()}
          >
            <GlassCard borderGlow style={styles.card}>
              <Text style={styles.cardTitle}>Create Account</Text>

              {displayError && (
                <Animated.View
                  entering={FadeInDown.duration(300)}
                  style={styles.errorBanner}
                >
                  <MaterialCommunityIcons
                    name="alert-circle"
                    size={18}
                    color={theme.colors.error}
                  />
                  <Text style={styles.errorText}>{displayError}</Text>
                </Animated.View>
              )}

              <GlassInput
                label="Display Name"
                icon="account-outline"
                placeholder="Your name"
                value={displayName}
                onChangeText={(text) => {
                  setDisplayName(text);
                  setLocalError('');
                }}
                autoCapitalize="words"
              />

              <GlassInput
                label="Email"
                icon="email-outline"
                placeholder="your@email.com"
                value={email}
                onChangeText={(text) => {
                  setEmail(text);
                  setLocalError('');
                  if (error) clearError();
                }}
                keyboardType="email-address"
                autoCapitalize="none"
                autoCorrect={false}
              />

              <GlassInput
                label="Password"
                icon="lock-outline"
                placeholder="At least 6 characters"
                value={password}
                onChangeText={(text) => {
                  setPassword(text);
                  setLocalError('');
                }}
                secureTextEntry
              />

              <GlassInput
                label="Confirm Password"
                icon="lock-check-outline"
                placeholder="Re-enter your password"
                value={confirmPassword}
                onChangeText={(text) => {
                  setConfirmPassword(text);
                  setLocalError('');
                }}
                secureTextEntry
                error={
                  confirmPassword && password !== confirmPassword
                    ? 'Passwords do not match'
                    : undefined
                }
              />

              <GlassButton
                title="Create Account"
                onPress={handleRegister}
                loading={isLoading}
                disabled={
                  !displayName.trim() ||
                  !email.trim() ||
                  !password ||
                  !confirmPassword
                }
                fullWidth
                size="lg"
                icon="account-check"
              />

              <View style={styles.featureRow}>
                <View style={styles.featureItem}>
                  <MaterialCommunityIcons
                    name="shield-check"
                    size={16}
                    color={theme.colors.success}
                  />
                  <Text style={styles.featureText}>Secure</Text>
                </View>
                <View style={styles.featureItem}>
                  <MaterialCommunityIcons
                    name="numeric"
                    size={16}
                    color={theme.colors.accent.secondary}
                  />
                  <Text style={styles.featureText}>Unique Code</Text>
                </View>
                <View style={styles.featureItem}>
                  <MaterialCommunityIcons
                    name="wifi-off"
                    size={16}
                    color={theme.colors.warning}
                  />
                  <Text style={styles.featureText}>Offline</Text>
                </View>
              </View>

              <View style={styles.divider}>
                <View style={styles.dividerLine} />
                <Text style={styles.dividerText}>or</Text>
                <View style={styles.dividerLine} />
              </View>

              <Pressable
                onPress={() => router.replace('/(auth)/login')}
                style={styles.switchLink}
              >
                <Text style={styles.switchText}>
                  Already have an account?{' '}
                  <Text style={styles.switchTextAccent}>Sign In</Text>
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
    paddingVertical: theme.spacing['2xl'],
  },
  header: {
    alignItems: 'center',
    marginBottom: theme.spacing.xl,
  },
  logoContainer: {
    width: 80,
    height: 80,
    borderRadius: 24,
    backgroundColor: 'rgba(6, 182, 212, 0.12)',
    borderWidth: 1,
    borderColor: 'rgba(6, 182, 212, 0.25)',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: theme.spacing.base,
    ...theme.shadows.glowCyan,
  },
  title: {
    fontSize: theme.typography.sizes['2xl'],
    fontWeight: '800',
    color: theme.colors.text.primary,
    letterSpacing: -0.5,
  },
  subtitle: {
    fontSize: theme.typography.sizes.sm,
    color: theme.colors.text.muted,
    marginTop: theme.spacing.xs,
  },
  card: {
    gap: theme.spacing.xs,
  },
  cardTitle: {
    fontSize: theme.typography.sizes.lg,
    fontWeight: '700',
    color: theme.colors.text.primary,
    marginBottom: theme.spacing.base,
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
  featureRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: theme.spacing.xl,
    marginTop: theme.spacing.lg,
  },
  featureItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  featureText: {
    fontSize: theme.typography.sizes.xs,
    color: theme.colors.text.muted,
  },
  divider: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: theme.spacing.md,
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
