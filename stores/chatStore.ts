// ============================================================
// MRS Chat — Chat Store (Zustand)
// Global chat state: rooms, active chat, and messages
// ============================================================

import { create } from 'zustand';
import { ChatRoom, Message, User } from '@/types';
import {
  subscribeToChatRooms,
  subscribeToMessages,
  sendMessage as chatSendMessage,
  setTypingStatus,
  subscribeToTypingStatus,
  getChatRoomId,
  markMessagesAsRead,
} from '@/services/chat';
import { getUserById } from '@/services/users';
import { useAuthStore } from '@/stores/authStore';

interface ChatStore {
  // State
  rooms: ChatRoom[];
  activeRoomId: string | null;
  messages: Record<string, Message[]>; // roomId → messages
  typingUsers: Record<string, string[]>; // roomId → typing user IDs
  connectedUsers: Record<string, User>; // userId → User profile cache
  isLoadingRooms: boolean;
  isLoadingMessages: boolean;

  // Subscription cleanup functions
  _unsubscribeRooms: (() => void) | null;
  _unsubscribeMessages: (() => void) | null;
  _unsubscribeTyping: (() => void) | null;

  // Actions
  subscribeToRooms: (userId: string) => void;
  openChat: (roomId: string) => void;
  closeChat: () => void;
  sendMessage: (roomId: string, senderId: string, text: string) => Promise<void>;
  loadUserProfile: (userId: string) => Promise<User | null>;
  setTyping: (roomId: string, userId: string, isTyping: boolean) => void;
  cleanup: () => void;
}

export const useChatStore = create<ChatStore>((set, get) => ({
  rooms: [],
  activeRoomId: null,
  messages: {},
  typingUsers: {},
  connectedUsers: {},
  isLoadingRooms: true,
  isLoadingMessages: false,

  _unsubscribeRooms: null,
  _unsubscribeMessages: null,
  _unsubscribeTyping: null,

  subscribeToRooms: (userId: string) => {
    // Cleanup any existing subscription
    get()._unsubscribeRooms?.();

    const unsubscribe = subscribeToChatRooms(userId, (rooms) => {
      set({ rooms, isLoadingRooms: false });

      // Pre-load user profiles for all room participants
      rooms.forEach((room) => {
        room.participants.forEach((participantId) => {
          if (participantId !== userId && !get().connectedUsers[participantId]) {
            get().loadUserProfile(participantId);
          }
        });
      });
    });

    set({ _unsubscribeRooms: unsubscribe });
  },

  openChat: (roomId: string) => {
    // Cleanup existing message subscription
    get()._unsubscribeMessages?.();
    get()._unsubscribeTyping?.();

    set({ activeRoomId: roomId, isLoadingMessages: true });

    // Subscribe to messages
    const unsubMessages = subscribeToMessages(roomId, 50, (messages) => {
      set((state) => ({
        messages: { ...state.messages, [roomId]: messages },
        isLoadingMessages: false,
      }));

      // Mark unread messages from the other user as read
      const currentUser = useAuthStore.getState().user;
      if (currentUser) {
        const unreadMessageIds = messages
          .filter((msg) => msg.senderId !== currentUser.uid && msg.status !== 'read')
          .map((msg) => msg.id);

        if (unreadMessageIds.length > 0) {
          markMessagesAsRead(roomId, unreadMessageIds, currentUser.uid).catch(console.error);
        }
      }
    });

    // Subscribe to typing status
    const unsubTyping = subscribeToTypingStatus(roomId, (typingUsers) => {
      set((state) => ({
        typingUsers: { ...state.typingUsers, [roomId]: typingUsers },
      }));
    });

    set({
      _unsubscribeMessages: unsubMessages,
      _unsubscribeTyping: unsubTyping,
    });
  },

  closeChat: () => {
    get()._unsubscribeMessages?.();
    get()._unsubscribeTyping?.();
    set({
      activeRoomId: null,
      _unsubscribeMessages: null,
      _unsubscribeTyping: null,
    });
  },

  sendMessage: async (roomId, senderId, text) => {
    try {
      await chatSendMessage(roomId, senderId, text);
    } catch (error) {
      console.error('Failed to send message:', error);
      throw error;
    }
  },

  loadUserProfile: async (userId: string) => {
    // Don't load if already cached
    if (get().connectedUsers[userId]) {
      return get().connectedUsers[userId];
    }

    try {
      const user = await getUserById(userId);
      if (user) {
        set((state) => ({
          connectedUsers: { ...state.connectedUsers, [userId]: user },
        }));
      }
      return user;
    } catch (error) {
      console.error('Failed to load user profile:', error);
      return null;
    }
  },

  setTyping: (roomId, userId, isTyping) => {
    setTypingStatus(roomId, userId, isTyping).catch(console.error);
  },

  cleanup: () => {
    get()._unsubscribeRooms?.();
    get()._unsubscribeMessages?.();
    get()._unsubscribeTyping?.();
    set({
      rooms: [],
      activeRoomId: null,
      messages: {},
      typingUsers: {},
      _unsubscribeRooms: null,
      _unsubscribeMessages: null,
      _unsubscribeTyping: null,
    });
  },
}));
