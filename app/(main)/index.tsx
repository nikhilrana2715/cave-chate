// ============================================================
// MRS Chat — Chat List Screen (Home)
// Shows all conversations with glass-styled list items
// ============================================================

import React from 'react';
import {
  StyleSheet,
  View,
  Text,
  FlatList,
  Platform,
} from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { router } from 'expo-router';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import AnimatedBackground from '@/components/ui/AnimatedBackground';
import ChatListItem from '@/components/chat/ChatListItem';
import EmptyState from '@/components/common/EmptyState';
import GlassButton from '@/components/ui/GlassButton';
import { useAuthStore } from '@/stores/authStore';
import { useChatStore } from '@/stores/chatStore';
import { useThemeStore } from '@/stores/themeStore';
import { useNetworkStatus } from '@/hooks/useNetworkStatus';
import { theme } from '@/constants/theme';
import { ChatRoom } from '@/types';

export default function ChatListScreen() {
  const { user } = useAuthStore();
  const { rooms, connectedUsers, isLoadingRooms } = useChatStore();
  const { isConnected } = useNetworkStatus();

  // Listen to themeMode to trigger styling refresh
  const themeMode = useThemeStore((s) => s.themeMode);
  const styles = getStyles();

  const handleChatPress = (room: ChatRoom) => {
    router.push(`/(main)/chat/${room.id}`);
  };

  const renderItem = ({ item, index }: { item: ChatRoom; index: number }) => {
    if (!user) return null;
    const otherUserId = item.participants.find((id) => id !== user.uid);
    const otherUser = otherUserId ? connectedUsers[otherUserId] : undefined;

    if (!otherUser) return null;

    return (
      <ChatListItem
        room={item}
        otherUser={otherUser}
        currentUserId={user.uid}
        onPress={() => handleChatPress(item)}
        index={index}
      />
    );
  };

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
        <View>
          <Text style={styles.headerTitle}>Chats</Text>
          {!isConnected && (
            <View style={styles.offlineBadge}>
              <MaterialCommunityIcons
                name="wifi-off"
                size={12}
                color={theme.colors.warning}
              />
              <Text style={styles.offlineText}>Offline</Text>
            </View>
          )}
        </View>
        <View style={styles.headerActions}>
          <MaterialCommunityIcons
            name="magnify"
            size={24}
            color={theme.colors.text.secondary}
          />
        </View>
      </Animated.View>

      {/* Chat List */}
      {rooms.length === 0 && !isLoadingRooms ? (
        <EmptyState
          icon="chat-plus-outline"
          title="No Conversations Yet"
          description="Connect with someone using their 10-digit code to start chatting!"
          action={
            <GlassButton
              title="Add Member"
              onPress={() => router.push('/(main)/add-member')}
              icon="account-plus-outline"
              variant="primary"
            />
          }
        />
      ) : (
        <FlatList
          data={rooms}
          renderItem={renderItem}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.list}
          showsVerticalScrollIndicator={false}
        />
      )}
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
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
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
    headerActions: {
      flexDirection: 'row',
      gap: theme.spacing.lg,
    },
    offlineBadge: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 4,
      marginTop: 2,
    },
    offlineText: {
      fontSize: theme.typography.sizes.xs,
      color: theme.colors.warning,
      fontWeight: '500',
    },
    list: {
      paddingTop: theme.spacing.sm,
      paddingBottom: 100,
    },
  });
}
