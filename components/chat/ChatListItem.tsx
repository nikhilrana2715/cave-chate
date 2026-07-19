// ============================================================
// MRS Chat — ChatListItem Component
// Glass-styled chat list row with avatar, name, message preview
// ============================================================

import React from 'react';
import {
  StyleSheet,
  View,
  Text,
  Pressable,
  Platform,
} from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  FadeInRight,
} from 'react-native-reanimated';
import Avatar from '@/components/ui/Avatar';
import { theme } from '@/constants/theme';
import { ChatRoom, User } from '@/types';
import { formatChatListTime, truncateText } from '@/utils/formatters';

interface ChatListItemProps {
  room: ChatRoom;
  otherUser: User;
  currentUserId: string;
  onPress: () => void;
  index: number;
}

export default function ChatListItem({
  room,
  otherUser,
  currentUserId,
  onPress,
  index,
}: ChatListItemProps) {
  const scale = useSharedValue(1);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const lastMsg = room.lastMessage;
  const isMyMessage = lastMsg?.senderId === currentUserId;
  const messagePreview = lastMsg
    ? (isMyMessage ? 'You: ' : '') + truncateText(lastMsg.text, 40)
    : 'Start a conversation';

  return (
    <Animated.View
      entering={FadeInRight.delay(index * 60).duration(400).springify()}
      style={animatedStyle}
    >
      <Pressable
        onPress={onPress}
        onPressIn={() => {
          scale.value = withTiming(0.98, { duration: 100 });
        }}
        onPressOut={() => {
          scale.value = withTiming(1, { duration: 200 });
        }}
        style={[
          styles.container,
            Platform.OS === 'web' && ({
              cursor: 'pointer',
              transition: 'background-color 0.15s ease',
            } as any),
        ]}
      >
        <Avatar
          name={otherUser?.displayName || '?'}
          avatarUrl={otherUser?.avatarUrl}
          size={52}
          showStatus
          isOnline={otherUser?.isOnline || false}
        />

        <View style={styles.content}>
          <View style={styles.topRow}>
            <Text style={styles.name} numberOfLines={1}>
              {otherUser?.displayName || 'Unknown User'}
            </Text>
            <Text style={styles.time}>
              {lastMsg ? formatChatListTime(lastMsg.timestamp) : ''}
            </Text>
          </View>

          <View style={styles.bottomRow}>
            <Text
              style={[
                styles.preview,
                !lastMsg && styles.previewEmpty,
              ]}
              numberOfLines={1}
            >
              {messagePreview}
            </Text>

            {/* Unread badge - placeholder */}
            {room.unreadCount && room.unreadCount > 0 ? (
              <View style={styles.badge}>
                <Text style={styles.badgeText}>
                  {room.unreadCount > 99 ? '99+' : room.unreadCount}
                </Text>
              </View>
            ) : null}
          </View>
        </View>
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: theme.spacing.lg,
    paddingVertical: theme.spacing.md,
    borderRadius: theme.borderRadius.lg,
    marginHorizontal: theme.spacing.sm,
    marginVertical: 2,
  },
  content: {
    flex: 1,
    marginLeft: theme.spacing.md,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: theme.colors.glass.border,
    paddingBottom: theme.spacing.md,
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  name: {
    fontSize: theme.typography.sizes.base,
    fontWeight: '600',
    color: theme.colors.text.primary,
    flex: 1,
    marginRight: theme.spacing.sm,
  },
  time: {
    fontSize: theme.typography.sizes.xs,
    color: theme.colors.text.muted,
  },
  bottomRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  preview: {
    fontSize: theme.typography.sizes.sm,
    color: theme.colors.text.secondary,
    flex: 1,
    marginRight: theme.spacing.sm,
  },
  previewEmpty: {
    fontStyle: 'italic',
    color: theme.colors.text.muted,
  },
  badge: {
    backgroundColor: theme.colors.accent.primary,
    borderRadius: theme.borderRadius.full,
    minWidth: 22,
    height: 22,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 6,
  },
  badgeText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#fff',
  },
});
