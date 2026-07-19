// ============================================================
// MRS Chat — Profile Screen
// User profile with code display, settings, name editing, theme toggle
// ============================================================

import React, { useState, useEffect } from 'react';
import {
  StyleSheet,
  View,
  Text,
  ScrollView,
  Pressable,
  Platform,
} from 'react-native';
import Animated, { FadeInDown, FadeInUp } from 'react-native-reanimated';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import * as Clipboard from 'expo-clipboard';
import AnimatedBackground from '@/components/ui/AnimatedBackground';
import GlassCard from '@/components/ui/GlassCard';
import GlassButton from '@/components/ui/GlassButton';
import GlassModal from '@/components/ui/GlassModal';
import GlassInput from '@/components/ui/GlassInput';
import Avatar from '@/components/ui/Avatar';
import { useAuthStore } from '@/stores/authStore';
import { useChatStore } from '@/stores/chatStore';
import { useThemeStore } from '@/stores/themeStore';
import { updateUserProfile } from '@/services/users';
import { theme } from '@/constants/theme';
import { formatUserCode } from '@/utils/userCode';

export default function ProfileScreen() {
  const { user, logout, setUser } = useAuthStore();
  const { cleanup } = useChatStore();
  const [codeCopied, setCodeCopied] = useState(false);

  // Subscribe to themeMode to trigger component re-render
  const themeMode = useThemeStore((s) => s.themeMode);
  const styles = getStyles();

  // Settings states
  const [notificationsEnabled, setNotificationsEnabled] = useState(true);
  const [storageSyncEnabled, setStorageSyncEnabled] = useState(true);
  
  // Modals visibility
  const [showEditNameModal, setShowEditNameModal] = useState(false);
  const [showPrivacyModal, setShowPrivacyModal] = useState(false);
  
  // Input editing states
  const [newName, setNewName] = useState(user?.displayName || '');
  const [isUpdatingName, setIsUpdatingName] = useState(false);
  const [nameError, setNameError] = useState('');

  // Sync newName when user loads
  useEffect(() => {
    if (user) {
      setNewName(user.displayName);
    }
  }, [user]);

  const handleCopyCode = async () => {
    if (user?.userCode) {
      await Clipboard.setStringAsync(user.userCode);
      setCodeCopied(true);
      setTimeout(() => setCodeCopied(false), 2000);
    }
  };

  const handleLogout = async () => {
    cleanup();
    await logout();
  };

  const handleSaveName = async () => {
    if (!newName.trim()) {
      setNameError('Name cannot be empty.');
      return;
    }
    if (!user) return;

    setIsUpdatingName(true);
    setNameError('');
    try {
      await updateUserProfile(user.uid, { displayName: newName.trim() });
      setUser({ ...user, displayName: newName.trim() });
      setShowEditNameModal(false);
      alert('Name updated successfully!');
    } catch (err) {
      setNameError('Failed to update name. Please try again.');
    } finally {
      setIsUpdatingName(false);
    }
  };

  if (!user) {
    return (
      <View style={styles.loadingContainer}>
        <AnimatedBackground variant="minimal" />
        <Text style={styles.loadingText}>Loading profile...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <AnimatedBackground variant="minimal" />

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
        <Text style={styles.headerTitle}>Profile</Text>
      </Animated.View>

      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        {/* Avatar Card */}
        <Animated.View
          entering={FadeInUp.delay(200).duration(500).springify()}
        >
          <GlassCard borderGlow style={styles.avatarCard}>
            <View style={styles.avatarWrapper}>
              <Avatar
                name={user.displayName}
                avatarUrl={user.avatarUrl}
                size={96}
                showStatus
                isOnline={true}
              />
              <Pressable
                onPress={() => setShowEditNameModal(true)}
                style={styles.editAvatarIcon}
              >
                <MaterialCommunityIcons name="pencil" size={16} color="#fff" />
              </Pressable>
            </View>
            
            <View style={styles.displayNameRow}>
              <Text style={styles.displayName}>{user.displayName}</Text>
              <Pressable onPress={() => setShowEditNameModal(true)}>
                <MaterialCommunityIcons
                  name="square-edit-outline"
                  size={18}
                  color={theme.colors.accent.primaryLight}
                  style={styles.editNameIcon}
                />
              </Pressable>
            </View>
            
            <Text style={styles.email}>{user.email}</Text>

            {/* Connections count */}
            <View style={styles.statsRow}>
              <View style={styles.statItem}>
                <Text style={styles.statValue}>
                  {user.connections?.length || 0}
                </Text>
                <Text style={styles.statLabel}>Connections</Text>
              </View>
            </View>
          </GlassCard>
        </Animated.View>

        {/* User Code Card */}
        <Animated.View
          entering={FadeInUp.delay(300).duration(500).springify()}
        >
          <GlassCard style={styles.codeCard}>
            <View style={styles.codeHeader}>
              <MaterialCommunityIcons
                name="qrcode"
                size={22}
                color={theme.colors.accent.primaryLight}
              />
              <Text style={styles.codeLabel}>Your User Code</Text>
            </View>

            <Text style={styles.codeText}>
              {formatUserCode(user.userCode)}
            </Text>

            <Text style={styles.codeHint}>
              Share this code with others to connect
            </Text>

            <View style={styles.codeActions}>
              <GlassButton
                title={codeCopied ? 'Copied!' : 'Copy Code'}
                onPress={handleCopyCode}
                variant={codeCopied ? 'ghost' : 'secondary'}
                size="sm"
                icon={codeCopied ? 'check' : 'content-copy'}
              />
              <GlassButton
                title="Share"
                onPress={() => {
                  alert(`Share code: ${formatUserCode(user.userCode)}`);
                }}
                variant="secondary"
                size="sm"
                icon="share-variant"
              />
            </View>
          </GlassCard>
        </Animated.View>

        {/* Settings Card */}
        <Animated.View
          entering={FadeInUp.delay(400).duration(500).springify()}
        >
          <GlassCard noPadding style={styles.settingsCard}>
            <SettingItem
              icon="bell-outline"
              label="Notifications"
              value={notificationsEnabled ? 'Enabled' : 'Muted'}
              onPress={() => setNotificationsEnabled(!notificationsEnabled)}
            />
            <SettingItem
              icon="moon-waning-crescent"
              label="Theme Mode"
              value={themeMode === 'dark' ? 'Dark' : 'Light'}
              onPress={useThemeStore((s) => s.toggleTheme)}
            />
            <SettingItem
              icon="cloud-outline"
              label="Storage Sync"
              value={storageSyncEnabled ? 'Cloud Sync' : 'Local Only'}
              onPress={() => setStorageSyncEnabled(!storageSyncEnabled)}
            />
            <SettingItem
              icon="shield-check-outline"
              label="Privacy Settings"
              value="Manage"
              onPress={() => setShowPrivacyModal(true)}
              isLast
            />
          </GlassCard>
        </Animated.View>

        {/* Sign Out */}
        <Animated.View
          entering={FadeInUp.delay(500).duration(500).springify()}
          style={styles.logoutContainer}
        >
          <GlassButton
            title="Sign Out"
            onPress={handleLogout}
            variant="danger"
            fullWidth
            icon="logout"
          />
        </Animated.View>

        {/* App version */}
        <Text style={styles.version}>Cave Chate v1.0.0</Text>
      </ScrollView>

      {/* Edit Name Modal */}
      <GlassModal
        visible={showEditNameModal}
        onClose={() => setShowEditNameModal(false)}
        title="Edit Display Name"
      >
        <View style={styles.modalBody}>
          <GlassInput
            label="Full Name"
            placeholder="Type your name"
            icon="account-outline"
            value={newName}
            onChangeText={(t) => {
              setNewName(t);
              setNameError('');
            }}
            error={nameError || undefined}
          />
          <View style={styles.modalButtons}>
            <GlassButton
              title="Cancel"
              onPress={() => setShowEditNameModal(false)}
              variant="secondary"
              style={{ flex: 1 }}
            />
            <GlassButton
              title="Save"
              onPress={handleSaveName}
              loading={isUpdatingName}
              style={{ flex: 1 }}
            />
          </View>
        </View>
      </GlassModal>

      {/* Privacy Settings Modal */}
      <GlassModal
        visible={showPrivacyModal}
        onClose={() => setShowPrivacyModal(false)}
        title="Privacy Options"
      >
        <View style={styles.modalBody}>
          <Text style={styles.privacyHint}>
            Manage how your profile behaves online.
          </Text>
          <View style={styles.privacyItem}>
            <View style={{ flex: 1 }}>
              <Text style={styles.privacyLabel}>Online Status Visibility</Text>
              <Text style={styles.privacyDesc}>Show other users when you are active</Text>
            </View>
            <Pressable
              onPress={() => alert('Online status toggled. Saving preferences...')}
              style={styles.statusToggleButton}
            >
              <Text style={styles.statusToggleText}>Active</Text>
            </Pressable>
          </View>

          <View style={[styles.privacyItem, { borderBottomWidth: 0 }]}>
            <View style={{ flex: 1 }}>
              <Text style={styles.privacyLabel}>Account Visibility</Text>
              <Text style={styles.privacyDesc}>Allow discovery via search queries</Text>
            </View>
            <Pressable
              onPress={() => alert('Discovery settings updated.')}
              style={styles.statusToggleButton}
            >
              <Text style={styles.statusToggleText}>Public</Text>
            </Pressable>
          </View>

          <GlassButton
            title="Close Settings"
            onPress={() => setShowPrivacyModal(false)}
            fullWidth
            variant="secondary"
          />
        </View>
      </GlassModal>
    </View>
  );
}

function SettingItem({
  icon,
  label,
  value,
  isLast = false,
  onPress,
}: {
  icon: string;
  label: string;
  value: string;
  isLast?: boolean;
  onPress?: () => void;
}) {
  const themeMode = useThemeStore((s) => s.themeMode);
  const settingStyles = getSettingStyles();

  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        settingStyles.container,
        !isLast && settingStyles.borderBottom,
        pressed && onPress && { backgroundColor: 'rgba(255,255,255,0.05)' },
      ]}
    >
      <MaterialCommunityIcons
        name={icon as any}
        size={22}
        color={theme.colors.text.secondary}
      />
      <Text style={settingStyles.label}>{label}</Text>
      <View style={settingStyles.right}>
        {value ? (
          <Text style={settingStyles.value}>{value}</Text>
        ) : null}
        <MaterialCommunityIcons
          name="chevron-right"
          size={20}
          color={theme.colors.text.muted}
        />
      </View>
    </Pressable>
  );
}

function getSettingStyles() {
  return StyleSheet.create({
    container: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingHorizontal: theme.spacing.lg,
      paddingVertical: theme.spacing.base,
      gap: theme.spacing.md,
    },
    borderBottom: {
      borderBottomWidth: StyleSheet.hairlineWidth,
      borderBottomColor: theme.colors.glass.border,
    },
    label: {
      flex: 1,
      fontSize: theme.typography.sizes.base,
      color: theme.colors.text.primary,
    },
    right: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: theme.spacing.xs,
    },
    value: {
      fontSize: theme.typography.sizes.sm,
      color: theme.colors.text.muted,
    },
  });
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
      backgroundColor: themeMode => theme.colors.background.primary === '#f8fafc' 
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
    content: {
      paddingHorizontal: theme.spacing.lg,
      paddingTop: theme.spacing.xl,
      paddingBottom: 120,
      gap: theme.spacing.lg,
    },
    avatarCard: {
      alignItems: 'center',
      gap: theme.spacing.xs,
    },
    avatarWrapper: {
      position: 'relative',
    },
    editAvatarIcon: {
      position: 'absolute',
      bottom: 0,
      right: 0,
      width: 28,
      height: 28,
      borderRadius: 14,
      backgroundColor: theme.colors.accent.primary,
      justifyContent: 'center',
      alignItems: 'center',
      borderWidth: 2,
      borderColor: theme.colors.background.primary,
    },
    displayNameRow: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 8,
      marginTop: theme.spacing.sm,
    },
    displayName: {
      fontSize: theme.typography.sizes.xl,
      fontWeight: '700',
      color: theme.colors.text.primary,
    },
    editNameIcon: {
      marginTop: 2,
    },
    email: {
      fontSize: theme.typography.sizes.sm,
      color: theme.colors.text.muted,
    },
    statsRow: {
      flexDirection: 'row',
      marginTop: theme.spacing.md,
    },
    statItem: {
      alignItems: 'center',
      paddingHorizontal: theme.spacing.xl,
    },
    statValue: {
      fontSize: theme.typography.sizes.xl,
      fontWeight: '800',
      color: theme.colors.accent.primaryLight,
    },
    statLabel: {
      fontSize: theme.typography.sizes.xs,
      color: theme.colors.text.muted,
      marginTop: 2,
    },
    codeCard: {
      alignItems: 'center',
      gap: theme.spacing.md,
    },
    codeHeader: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: theme.spacing.sm,
    },
    codeLabel: {
      fontSize: theme.typography.sizes.base,
      fontWeight: '600',
      color: theme.colors.text.secondary,
    },
    codeText: {
      fontSize: theme.typography.sizes['3xl'],
      fontWeight: '800',
      color: theme.colors.accent.primaryLight,
      letterSpacing: 3,
      fontVariant: ['tabular-nums'],
    },
    codeHint: {
      fontSize: theme.typography.sizes.xs,
      color: theme.colors.text.muted,
    },
    codeActions: {
      flexDirection: 'row',
      gap: theme.spacing.md,
      marginTop: theme.spacing.sm,
    },
    settingsCard: {
      overflow: 'hidden',
    },
    logoutContainer: {
      marginTop: theme.spacing.md,
    },
    version: {
      textAlign: 'center',
      fontSize: theme.typography.sizes.xs,
      color: theme.colors.text.muted,
      marginTop: theme.spacing.lg,
    },
    loadingContainer: {
      flex: 1,
      justifyContent: 'center',
      alignItems: 'center',
      backgroundColor: theme.colors.background.primary,
    },
    loadingText: {
      fontSize: theme.typography.sizes.base,
      color: theme.colors.text.secondary,
      marginTop: theme.spacing.md,
    },
    modalBody: {
      gap: theme.spacing.md,
    },
    modalButtons: {
      flexDirection: 'row',
      gap: theme.spacing.md,
      marginTop: theme.spacing.xs,
    },
    privacyHint: {
      fontSize: theme.typography.sizes.sm,
      color: theme.colors.text.muted,
      marginBottom: theme.spacing.xs,
    },
    privacyItem: {
      flexDirection: 'row',
      alignItems: 'center',
      borderBottomWidth: StyleSheet.hairlineWidth,
      borderBottomColor: theme.colors.glass.border,
      paddingVertical: theme.spacing.md,
      gap: theme.spacing.md,
    },
    privacyLabel: {
      fontSize: theme.typography.sizes.base,
      fontWeight: '600',
      color: theme.colors.text.primary,
    },
    privacyDesc: {
      fontSize: theme.typography.sizes.xs,
      color: theme.colors.text.muted,
      marginTop: 2,
    },
    statusToggleButton: {
      paddingHorizontal: theme.spacing.md,
      paddingVertical: theme.spacing.xs,
      borderRadius: theme.borderRadius.sm,
      backgroundColor: 'rgba(124, 58, 237, 0.15)',
      borderWidth: 1,
      borderColor: 'rgba(124, 58, 237, 0.3)',
    },
    statusToggleText: {
      fontSize: theme.typography.sizes.xs,
      color: theme.colors.accent.primaryLight,
      fontWeight: '600',
    },
  });
}
