// ============================================================
// click Chat — useMessages Hook
// Message loading, sending, and typing indicator management
// ============================================================

import { useEffect, useCallback } from 'react';
import { useChatStore } from '@/stores/chatStore';
import { useAuthStore } from '@/stores/authStore';
import { Message } from '@/types';

export function useMessages(roomId: string | null) {
  const user = useAuthStore((state) => state.user);
  const messages = useChatStore((state) => state.messages);
  const typingUsers = useChatStore((state) => state.typingUsers);
  const isLoadingMessages = useChatStore((state) => state.isLoadingMessages);
  const sendMessageAction = useChatStore((state) => state.sendMessage);
  const setTyping = useChatStore((state) => state.setTyping);

  const roomMessages = roomId ? messages[roomId] || [] : [];
  const roomTypingUsers = roomId ? typingUsers[roomId] || [] : [];

  const sendTextMessage = useCallback(
    async (text: string) => {
      if (!roomId || !user) return;
      await sendMessageAction(roomId, user.uid, text);
    },
    [roomId, user]
  );

  const updateTypingStatus = useCallback(
    (isTyping: boolean) => {
      if (!roomId || !user) return;
      setTyping(roomId, user.uid, isTyping);
    },
    [roomId, user]
  );

  return {
    messages: roomMessages,
    typingUsers: roomTypingUsers,
    isLoadingMessages,
    sendMessage: sendTextMessage,
    setTyping: updateTypingStatus,
  };
}
