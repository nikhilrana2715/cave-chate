// ============================================================
// MRS Chat — Add Member Screen
// Connect with users via 10-digit code
// ============================================================

import React, { useState, useCallback } from 'react';
import {
  StyleSheet,
  View,
  Text,
  Platform,
} from 'react-native';
import Animated, {
  FadeInDown,
  FadeInUp,
  FadeIn,
} from 'react-native-reanimated';
import { router } from 'expo-router';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import AnimatedBackground from '@/components/ui/AnimatedBackground';
import GlassCard from '@/components/ui/GlassCard';
import GlassInput from '@/components/ui/GlassInput';
import GlassButton from '@/components/ui/GlassButton';
import Avatar from '@/components/ui/Avatar';
import { useAuthStore } from '@/stores/authStore';
import { useThemeStore } from '@/stores/themeStore';
import { getUserByCode, connectUsers } from '@/services/users';
import { getOrCreateChatRoom } from '@/services/chat';
import { theme } from '@/constants/theme';
import { User } from '@/types';
import { formatUserCode, stripUserCode } from '@/utils/userCode';

export default function AddMemberScreen() {
  const { user } = useAuthStore();
  const [code, setCode] = useState('');
  const [foundUser, setFoundUser] = useState<User | null>(null);
  const [isSearching, setIsSearching] = useState(false);
  const [isConnecting, setIsConnecting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Subscribe to themeMode to trigger style refresh on toggle
  const themeMode = useThemeStore((s) => s.themeMode);
  const styles = getStyles();

  const handleCodeChange = (text: string) => {
    const digits = text.replace(/\D/g, '').slice(0, 10);
    setCode(formatUserCode(digits));
    setFoundUser(null);
    setError('');
    setSuccess('');
  };

  const handleSearch = useCallback(async () => {
    const cleanCode = stripUserCode(code);
    if (cleanCode.length !== 10) {
      setError('Please enter a complete 10-digit code.');
      return;
    }

    if (user && cleanCode === user.userCode) {
      setError("That's your own code! Enter another user's code.");
      return;
    }

    setIsSearching(true);
    setError('');
    setFoundUser(null);

    try {
      const found = await getUserByCode(cleanCode);
      if (found) {
        if (user && user.connections.includes(found.uid)) {
          setError('You are already connected with this user.');
          setIsSearching(false);
          return;
        }
        setFoundUser(found);
      } else {
        setError('No user found with this code. Please check and try again.');
      }
    } catch (err) {
      setError('Something went wrong. Please try again.');
    } finally {
      setIsSearching(false);
    }
  }, [code, user]);

  const handleConnect = useCallback(async () => {
    if (!user || !foundUser) return;

    setIsConnecting(true);
    try {
      const connected = await connectUsers(user.uid, foundUser.uid);
      if (connected) {
        const room = await getOrCreateChatRoom(user.uid, foundUser.uid);
        setSuccess(`Connected with ${foundUser.displayName}! 🎉`);
        setFoundUser(null);
        setCode('');

        setTimeout(() => {
          router.push(`/(main)/chat/${room.id}`);
        }, 1200);
      } else {
        setError('You are already connected with this user.');
      }
    } catch (err) {
      setError('Failed to connect. Please try again.');
    } finally {
      setIsConnecting(false);
    }
  }, [user, foundUser]);

  return (
    <View style={styles.container}>
      <AnimatedBackground variant="default" />

      {/* Header */}
      <Animated.View
        entering={FadeInDown.duration(400)}
        style={[
          styles.header,
          Platform.OS === 'web' && {
            // @ts-ignore
            backdropFilter: 'blur(20px)',
            WebkitBackdropFilter: 'blur(20px)',
          },
        ]}
      >
        <Text style={styles.headerTitle}>Connect</Text>
        <Text style={styles.headerSubtitle}>
          Enter a 10-digit code to add a member
        </Text>
      </Animated.View>

      <View style={styles.content}>
        {/* Code Input Card */}
        <Animated.View
          entering={FadeInUp.delay(200).duration(500).springify()}
        >
          <GlassCard borderGlow style={styles.inputCard}>
            <View style={styles.inputHeader}>
              <MaterialCommunityIcons
                name="qrcode-scan"
                size={24}
                color={theme.colors.accent.primaryLight}
              />
              <Text style={styles.inputTitle}>User Code</Text>
            </View>

            <GlassInput
              placeholder="XXXX-XXX-XXX"
              value={code}
              onChangeText={handleCodeChange}
              keyboardType="number-pad"
              maxLength={12}
              icon="numeric"
              error={error || undefined}
            />

            <GlassButton
              title="Search"
              onPress={handleSearch}
              loading={isSearching}
              disabled={stripUserCode(code).length !== 10}
              fullWidth
              icon="magnify"
            />
          </GlassCard>
        </Animated.View>

        {/* Success Message */}
        {success ? (
          <Animated.View
            entering={FadeIn.duration(400)}
            style={styles.successBanner}
          >
            <MaterialCommunityIcons
              name="check-circle"
              size={20}
              color={theme.colors.success}
            />
            <Text style={styles.successText}>{success}</Text>
          </Animated.View>
        ) : null}

        {/* Found User Preview */}
        {foundUser ? (
          <Animated.View
            entering={FadeInUp.delay(100).duration(400).springify()}
          >
            <GlassCard style={styles.userCard}>
              <View style={styles.userInfo}>
                <Avatar
                  name={foundUser.displayName}
                  avatarUrl={foundUser.avatarUrl}
                  size={64}
                  showStatus
                  isOnline={foundUser.isOnline}
                />
                <View style={styles.userDetails}>
                  <Text style={styles.userName}>
                    {foundUser.displayName}
                  </Text>
                  <Text style={styles.userEmail}>
                    {foundUser.email}
                  </Text>
                  <View style={styles.statusBadge}>
                    <View
                      style={[
                        styles.statusDot,
                        {
                          backgroundColor: foundUser.isOnline
                            ? theme.colors.online
                            : theme.colors.offline,
                        },
                      ]}
                    />
                    <Text style={styles.statusText}>
                      {foundUser.isOnline ? 'Online' : 'Offline'}
                    </Text>
                  </View>
                </View>
              </View>

              <GlassButton
                title="Connect & Start Chatting"
                onPress={handleConnect}
                loading={isConnecting}
                fullWidth
                size="lg"
                icon="account-check"
                variant="primary"
              />
            </GlassCard>
          </Animated.View>
        ) : null}

        {/* Info Card */}
        <Animated.View
          entering={FadeInUp.delay(400).duration(500).springify()}
        >
          <GlassCard style={styles.infoCard}>
            <Text style={styles.infoTitle}>How it works</Text>
            <View style={styles.infoStep}>
              <View style={styles.stepNumber}>
                <Text style={styles.stepNumberText}>1</Text>
              </View>
              <Text style={styles.stepText}>
                Ask your friend for their 10-digit User Code
              </Text>
            </View>
            <View style={styles.infoStep}>
              <View style={styles.stepNumber}>
                <Text style={styles.stepNumberText}>2</Text>
              </View>
              <Text style={styles.stepText}>
                Enter the code above and tap Search
              </Text>
            </View>
            <View style={styles.infoStep}>
              <View style={styles.stepNumber}>
                <Text style={styles.stepNumberText}>3</Text>
              </View>
              <Text style={styles.stepText}>
                Verify the profile and tap Connect
              </Text>
            </View>
          </GlassCard>
        </Animated.View>
      </View>
    </View>
  );
}

function getStyles() {
  return StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: theme.colors.background.primary,
    },
    header: {
      paddingHorizontal: theme.spacing.xl,
      paddingTop: Platform.OS === 'ios' ? 60 : 48,
      paddingBottom: theme.spacing.base,
      backgroundColor: theme.colors.background.primary === '#f8fafc' 
        ? 'rgba(248, 250, 252, 0.85)' 
        : 'rgba(10, 10, 26, 0.7)',
      borderBottomWidth: 1,
      borderBottomColor: theme.colors.glass.border,
    },
    headerTitle: {
      fontSize: theme.typography.sizes['2xl'],
      fontWeight: '800',
      color: theme.colors.text.primary,
      letterSpacing: -0.5,
    },
    headerSubtitle: {
      fontSize: theme.typography.sizes.sm,
      color: theme.colors.text.muted,
      marginTop: 4,
    },
    content: {
      flex: 1,
      paddingHorizontal: theme.spacing.lg,
      paddingTop: theme.spacing.xl,
      gap: theme.spacing.lg,
    },
    inputCard: {
      gap: theme.spacing.base,
    },
    inputHeader: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: theme.spacing.sm,
    },
    inputTitle: {
      fontSize: theme.typography.sizes.md,
      fontWeight: '600',
      color: theme.colors.text.primary,
    },
    successBanner: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: theme.colors.successLight,
      borderRadius: theme.borderRadius.md,
      padding: theme.spacing.md,
      gap: theme.spacing.sm,
      borderWidth: 1,
      borderColor: 'rgba(34, 197, 94, 0.2)',
    },
    successText: {
      fontSize: theme.typography.sizes.sm,
      color: theme.colors.success,
      fontWeight: '500',
    },
    userCard: {
      gap: theme.spacing.lg,
    },
    userInfo: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: theme.spacing.lg,
    },
    userDetails: {
      flex: 1,
    },
    userName: {
      fontSize: theme.typography.sizes.lg,
      fontWeight: '700',
      color: theme.colors.text.primary,
    },
    userEmail: {
      fontSize: theme.typography.sizes.sm,
      color: theme.colors.text.secondary,
      marginTop: 2,
    },
    statusBadge: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 6,
      marginTop: theme.spacing.sm,
    },
    statusDot: {
      width: 8,
      height: 8,
      borderRadius: 4,
    },
    statusText: {
      fontSize: theme.typography.sizes.xs,
      color: theme.colors.text.muted,
    },
    infoCard: {
      gap: theme.spacing.md,
    },
    infoTitle: {
      fontSize: theme.typography.sizes.base,
      fontWeight: '600',
      color: theme.colors.text.secondary,
      marginBottom: theme.spacing.xs,
    },
    infoStep: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: theme.spacing.md,
    },
    stepNumber: {
      width: 28,
      height: 28,
      borderRadius: 14,
      backgroundColor: 'rgba(124, 58, 237, 0.15)',
      borderWidth: 1,
      borderColor: 'rgba(124, 58, 237, 0.3)',
      justifyContent: 'center',
      alignItems: 'center',
    },
    stepNumberText: {
      fontSize: theme.typography.sizes.sm,
      fontWeight: '700',
      color: theme.colors.accent.primaryLight,
    },
    stepText: {
      flex: 1,
      fontSize: theme.typography.sizes.sm,
      color: theme.colors.text.secondary,
      lineHeight: 20,
    },
  });
}
