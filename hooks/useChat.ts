// ============================================================
// click Chat — useChat Hook
// Facade hook for global chat actions and states
// ============================================================

import { useChatStore } from '@/stores/chatStore';
import { ChatRoom, User } from '@/types';

export function useChat() {
  const rooms = useChatStore((state) => state.rooms);
  const activeRoomId = useChatStore((state) => state.activeRoomId);
  const connectedUsers = useChatStore((state) => state.connectedUsers);
  const isLoadingRooms = useChatStore((state) => state.isLoadingRooms);
  const subscribeToRooms = useChatStore((state) => state.subscribeToRooms);
  const openChat = useChatStore((state) => state.openChat);
  const closeChat = useChatStore((state) => state.closeChat);
  const loadUserProfile = useChatStore((state) => state.loadUserProfile);

  return {
    rooms,
    activeRoomId,
    connectedUsers,
    isLoadingRooms,
    subscribeToRooms,
    openChat,
    closeChat,
    loadUserProfile,
  };
}
