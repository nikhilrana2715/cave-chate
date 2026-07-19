// ============================================================
// MRS Chat — Type Definitions
// ============================================================

import { Timestamp } from 'firebase/firestore';

// ---- User Types ----

export interface User {
  uid: string;
  displayName: string;
  email: string;
  avatarUrl: string | null;
  userCode: string; // 10-digit unique code
  createdAt: Timestamp;
  lastSeen: Timestamp;
  isOnline: boolean;
  connections: string[]; // Array of connected user IDs
}

export interface UserCodeEntry {
  userId: string;
}

// ---- Message Types ----

export type MessageType = 'text' | 'image' | 'video' | 'audio' | 'file';

export type MessageStatus = 'sending' | 'sent' | 'delivered' | 'read';

export interface FileMetadata {
  url: string;
  fileName: string;
  fileSize: number;
  contentType: string;
  thumbnailUrl?: string;
}

export interface Message {
  id: string;
  senderId: string;
  text: string;
  type: MessageType;
  fileMetadata?: FileMetadata;
  createdAt: Timestamp;
  readBy: string[];
  status: MessageStatus;
}

// ---- Chat Room Types ----

export interface LastMessage {
  text: string;
  senderId: string;
  timestamp: Timestamp;
  type: MessageType;
}

export interface ChatRoom {
  id: string;
  participants: string[];
  lastMessage: LastMessage | null;
  createdAt: Timestamp;
  unreadCount?: number;
  typingUsers?: string[];
}

// ---- Navigation / UI Types ----

export interface ChatListItemData {
  room: ChatRoom;
  otherUser: User;
  unreadCount: number;
}

export type FilePickerOption = {
  id: string;
  label: string;
  icon: string;
  type: 'camera' | 'gallery' | 'video' | 'audio' | 'document' | 'file';
};

// ---- Auth Types ----

export interface AuthState {
  user: User | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  error: string | null;
}

// ---- Offline Queue Types ----

export interface PendingUpload {
  id: string;
  localUri: string;
  roomId: string;
  messageId: string;
  fileName: string;
  contentType: string;
  status: 'pending' | 'uploading' | 'failed';
  retryCount: number;
  createdAt: number;
}
