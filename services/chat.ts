// ============================================================
// MRS Chat — Chat Service
// Real-time messaging with Firestore
// ============================================================

import {
  collection,
  doc,
  addDoc,
  setDoc,
  getDoc,
  getDocs,
  query,
  where,
  orderBy,
  limit,
  startAfter,
  onSnapshot,
  serverTimestamp,
  updateDoc,
  arrayUnion,
  arrayRemove,
  Timestamp,
  QueryDocumentSnapshot,
} from 'firebase/firestore';
import { db } from './firebase';
import { ChatRoom, Message, MessageType, LastMessage, FileMetadata } from '@/types';

/**
 * Generate a deterministic chat room ID from two user IDs.
 * Always sorts alphabetically to ensure consistency.
 */
export function getChatRoomId(userId1: string, userId2: string): string {
  return [userId1, userId2].sort().join('_');
}

/**
 * Create or get a chat room between two users.
 */
export async function getOrCreateChatRoom(
  userId1: string,
  userId2: string
): Promise<ChatRoom> {
  const roomId = getChatRoomId(userId1, userId2);
  const roomRef = doc(db, 'chatRooms', roomId);
  const roomSnap = await getDoc(roomRef);

  if (roomSnap.exists()) {
    return { id: roomSnap.id, ...roomSnap.data() } as ChatRoom;
  }

  // Create new room
  const newRoom: Omit<ChatRoom, 'id'> = {
    participants: [userId1, userId2].sort(),
    lastMessage: null,
    createdAt: serverTimestamp() as unknown as Timestamp,
  };

  await setDoc(roomRef, newRoom);

  return { id: roomId, ...newRoom };
}

/**
 * Send a text message.
 */
export async function sendMessage(
  roomId: string,
  senderId: string,
  text: string,
  type: MessageType = 'text',
  fileMetadata?: FileMetadata
): Promise<string> {
  const messagesRef = collection(db, 'chatRooms', roomId, 'messages');

  const messageData: Omit<Message, 'id'> = {
    senderId,
    text,
    type,
    createdAt: serverTimestamp() as unknown as Timestamp,
    readBy: [senderId],
    status: 'sent',
    ...(fileMetadata && { fileMetadata }),
  };

  const docRef = await addDoc(messagesRef, messageData);

  // Update last message on the chat room
  const lastMessage: LastMessage = {
    text: type === 'text' ? text : `Sent ${type === 'file' ? 'a file' : `a ${type}`}`,
    senderId,
    timestamp: serverTimestamp() as unknown as Timestamp,
    type,
  };

  await updateDoc(doc(db, 'chatRooms', roomId), {
    lastMessage,
  });

  return docRef.id;
}

/**
 * Subscribe to real-time messages in a chat room.
 * Returns the most recent messages first (limited).
 */
export function subscribeToMessages(
  roomId: string,
  messageLimit: number = 50,
  callback: (messages: Message[]) => void
): () => void {
  const messagesRef = collection(db, 'chatRooms', roomId, 'messages');
  const q = query(
    messagesRef,
    orderBy('createdAt', 'desc'),
    limit(messageLimit)
  );

  return onSnapshot(q, (snapshot) => {
    const messages: Message[] = [];
    snapshot.forEach((docSnap) => {
      messages.push({
        id: docSnap.id,
        ...docSnap.data(),
      } as Message);
    });
    // Reverse to get chronological order (oldest first)
    callback(messages.reverse());
  });
}

/**
 * Load older messages (pagination).
 */
export async function loadOlderMessages(
  roomId: string,
  beforeDoc: QueryDocumentSnapshot,
  messageLimit: number = 30
): Promise<Message[]> {
  const messagesRef = collection(db, 'chatRooms', roomId, 'messages');
  const q = query(
    messagesRef,
    orderBy('createdAt', 'desc'),
    startAfter(beforeDoc),
    limit(messageLimit)
  );

  const snapshot = await getDocs(q);
  const messages: Message[] = [];
  snapshot.forEach((docSnap) => {
    messages.push({
      id: docSnap.id,
      ...docSnap.data(),
    } as Message);
  });

  return messages.reverse();
}

/**
 * Subscribe to chat rooms for a user.
 * Listens to all rooms where the user is a participant.
 */
export function subscribeToChatRooms(
  userId: string,
  callback: (rooms: ChatRoom[]) => void
): () => void {
  const roomsRef = collection(db, 'chatRooms');
  const q = query(
    roomsRef,
    where('participants', 'array-contains', userId)
  );

  return onSnapshot(q, (snapshot) => {
    const rooms: ChatRoom[] = [];
    snapshot.forEach((docSnap) => {
      rooms.push({
        id: docSnap.id,
        ...docSnap.data(),
      } as ChatRoom);
    });

    // Sort by last message timestamp (most recent first)
    rooms.sort((a, b) => {
      const timeA = a.lastMessage?.timestamp?.toMillis?.() || a.createdAt?.toMillis?.() || 0;
      const timeB = b.lastMessage?.timestamp?.toMillis?.() || b.createdAt?.toMillis?.() || 0;
      return timeB - timeA;
    });

    callback(rooms);
  });
}

/**
 * Mark messages as read.
 */
export async function markMessagesAsRead(
  roomId: string,
  messageIds: string[],
  userId: string
): Promise<void> {
  const batch = messageIds.map((msgId) => {
    const msgRef = doc(db, 'chatRooms', roomId, 'messages', msgId);
    return updateDoc(msgRef, {
      readBy: arrayUnion(userId),
      status: 'read',
    });
  });

  await Promise.all(batch);
}

/**
 * Update typing status for a user in a chat room.
 */
export async function setTypingStatus(
  roomId: string,
  userId: string,
  isTyping: boolean
): Promise<void> {
  const roomRef = doc(db, 'chatRooms', roomId);
  await updateDoc(roomRef, {
    typingUsers: isTyping ? arrayUnion(userId) : arrayRemove(userId),
  });
}

/**
 * Subscribe to typing status changes in a room.
 */
export function subscribeToTypingStatus(
  roomId: string,
  callback: (typingUsers: string[]) => void
): () => void {
  const roomRef = doc(db, 'chatRooms', roomId);
  return onSnapshot(roomRef, (snapshot) => {
    if (snapshot.exists()) {
      callback(snapshot.data().typingUsers || []);
    }
  });
}
