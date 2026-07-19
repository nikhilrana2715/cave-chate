// ============================================================
// MRS Chat — Call History Screen
// Glassmorphic log view of voice/video calls synced with Firestore
// ============================================================

import React from 'react';
import {
  StyleSheet,
  View,
  Text,
  FlatList,
  Pressable,
  Platform,
} from 'react-native';
import Animated, { FadeInDown, FadeInUp } from 'react-native-reanimated';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import AnimatedBackground from '@/components/ui/AnimatedBackground';
import GlassCard from '@/components/ui/GlassCard';
import Avatar from '@/components/ui/Avatar';
import { useCallStore } from '@/stores/callStore';
import { useAuthStore } from '@/stores/authStore';
import { useThemeStore } from '@/stores/themeStore';
import { theme } from '@/constants/theme';

export default function CallsScreen() {
  const { logs, clearLogs } = useCallStore();
  const { user } = useAuthStore();
  
  // Listen to themeMode to trigger re-renders
  const themeMode = useThemeStore((s) => s.themeMode);
  const styles = getStyles();

  const totalCalls = logs.length;
  const voiceCount = logs.filter((l) => l.type === 'voice').length;
  const videoCount = logs.filter((l) => l.type === 'video').length;

  const formatDuration = (sec: number) => {
    if (sec === 0) return 'Missed';
    const mins = Math.floor(sec / 60);
    const remainder = sec % 60;
    return mins > 0 ? `${mins}m ${remainder}s` : `${remainder}s`;
  };

  const formatLogTime = (timestamp: any) => {
    if (!timestamp) return '';
    const date = typeof timestamp.toMillis === 'function' 
      ? new Date(timestamp.toMillis()) 
      : new Date(timestamp);
    return (
      date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) +
      ' ' +
      date.toLocaleDateString([], { month: 'short', day: 'numeric' })
    );
  };

  const renderCallLog = ({ item, index }: { item: any; index: number }) => {
    const isCaller = item.callerId === user?.uid;
    const displayName = isCaller ? item.receiverName : item.callerName;
    const avatarUrl = isCaller ? item.receiverAvatar : item.callerAvatar;
    
    const isMissed = item.status === 'missed';
    const showAsMissed = isMissed && !isCaller;

    return (
      <Animated.View
        entering={FadeInDown.delay(index * 50).duration(400).springify()}
      >
        <GlassCard style={styles.logCard}>
          <Avatar name={displayName || '?'} avatarUrl={avatarUrl} size={48} />

          <View style={styles.logInfo}>
            <Text style={styles.logName}>{displayName}</Text>

            <View style={styles.detailsRow}>
              <MaterialCommunityIcons
                name={
                  isCaller
                    ? item.type === 'video'
                      ? 'video-outline'
                      : 'phone-outgoing'
                    : item.type === 'video'
                    ? 'video'
                    : 'phone'
                }
                size={14}
                color={showAsMissed ? theme.colors.error : theme.colors.text.secondary}
              />
              <Text style={styles.detailsText}>
                {isCaller
                  ? item.type === 'video'
                    ? 'Outgoing Video'
                    : 'Outgoing Voice'
                  : item.type === 'video'
                  ? 'Incoming Video'
                  : 'Incoming Voice'}
              </Text>
              <Text style={styles.dividerDot}>•</Text>
              <Text
                style={[
                  styles.detailsText,
                  showAsMissed && { color: theme.colors.error, fontWeight: '600' },
                ]}
              >
                {formatDuration(item.duration)}
              </Text>
            </View>

            <Text style={styles.logTime}>{formatLogTime(item.timestamp)}</Text>
          </View>

          <View style={styles.statusSection}>
            <MaterialCommunityIcons
              name={
                showAsMissed
                  ? 'phone-missed'
                  : isCaller
                  ? 'phone-outgoing'
                  : 'phone-incoming'
              }
              size={22}
              color={
                showAsMissed
                  ? theme.colors.error
                  : isCaller
                  ? theme.colors.accent.primaryLight
                  : theme.colors.success
              }
            />
          </View>
        </GlassCard>
      </Animated.View>
    );
  };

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
        <View style={styles.headerTitleRow}>
          <Text style={styles.headerTitle}>Call Log</Text>
          {logs.length > 0 && (
            <Pressable onPress={clearLogs} style={styles.clearBtn}>
              <MaterialCommunityIcons
                name="delete-sweep-outline"
                size={22}
                color={theme.colors.error}
              />
            </Pressable>
          )}
        </View>
        <Text style={styles.headerSubtitle}>
          Manage your voice and video call records
        </Text>
      </Animated.View>

      <FlatList
        data={logs}
        renderItem={renderCallLog}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.scrollList}
        showsVerticalScrollIndicator={false}
        ListHeaderComponent={
          <Animated.View entering={FadeInUp.delay(100).duration(400)}>
            <View style={styles.summaryContainer}>
              <GlassCard style={styles.summaryCard}>
                <Text style={styles.summaryVal}>{totalCalls}</Text>
                <Text style={styles.summaryLbl}>Total Calls</Text>
              </GlassCard>
              <GlassCard style={styles.summaryCard}>
                <Text style={styles.summaryVal}>{voiceCount}</Text>
                <Text style={styles.summaryLbl}>Voice</Text>
              </GlassCard>
              <GlassCard style={styles.summaryCard}>
                <Text style={styles.summaryVal}>{videoCount}</Text>
                <Text style={styles.summaryLbl}>Video</Text>
              </GlassCard>
            </View>
          </Animated.View>
        }
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <MaterialCommunityIcons
              name="phone-off"
              size={48}
              color={theme.colors.text.muted}
            />
            <Text style={styles.emptyText}>No calls logged yet</Text>
          </View>
        }
      />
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
    headerTitleRow: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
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
    clearBtn: {
      padding: theme.spacing.xs,
    },
    summaryContainer: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      gap: theme.spacing.md,
      marginBottom: theme.spacing.lg,
    },
    summaryCard: {
      flex: 1,
      alignItems: 'center',
      paddingVertical: theme.spacing.md,
    },
    summaryVal: {
      fontSize: theme.typography.sizes.xl,
      fontWeight: '800',
      color: theme.colors.accent.primaryLight,
    },
    summaryLbl: {
      fontSize: theme.typography.sizes.xs,
      color: theme.colors.text.muted,
      marginTop: 2,
    },
    scrollList: {
      paddingHorizontal: theme.spacing.lg,
      paddingTop: theme.spacing.xl,
      paddingBottom: 120,
    },
    logCard: {
      flexDirection: 'row',
      alignItems: 'center',
      padding: theme.spacing.md,
      marginBottom: theme.spacing.md,
      gap: theme.spacing.md,
    },
    logInfo: {
      flex: 1,
    },
    logName: {
      fontSize: theme.typography.sizes.base,
      fontWeight: '700',
      color: theme.colors.text.primary,
    },
    detailsRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 4,
      marginTop: 2,
    },
    detailsText: {
      fontSize: theme.typography.sizes.xs,
      color: theme.colors.text.secondary,
    },
    dividerDot: {
      fontSize: theme.typography.sizes.xs,
      color: theme.colors.text.muted,
    },
    logTime: {
      fontSize: 10,
      color: theme.colors.text.muted,
      marginTop: 4,
    },
    statusSection: {
      justifyContent: 'center',
      alignItems: 'center',
      paddingLeft: theme.spacing.xs,
    },
    emptyContainer: {
      alignItems: 'center',
      justifyContent: 'center',
      paddingVertical: 100,
      gap: theme.spacing.md,
    },
    emptyText: {
      fontSize: theme.typography.sizes.base,
      color: theme.colors.text.muted,
    },
  });
}
