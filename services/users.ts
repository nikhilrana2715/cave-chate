// ============================================================
// MRS Chat — Users Service
// User management, connections, and profile operations
// ============================================================

import {
  doc,
  getDoc,
  updateDoc,
  arrayUnion,
  serverTimestamp,
  onSnapshot,
} from 'firebase/firestore';
import { db } from './firebase';
import { lookupUserCode } from '@/utils/userCode';
import { User } from '@/types';

/**
 * Get a user's profile by their UID.
 */
export async function getUserById(uid: string): Promise<User | null> {
  const userDoc = await getDoc(doc(db, 'users', uid));
  if (!userDoc.exists()) return null;

  return {
    uid: userDoc.id,
    ...userDoc.data(),
  } as User;
}

/**
 * Look up a user by their 10-digit code.
 * Returns the user profile if found, null otherwise.
 */
export async function getUserByCode(code: string): Promise<User | null> {
  const userId = await lookupUserCode(code);
  if (!userId) return null;
  return getUserById(userId);
}

/**
 * Connect two users by adding each to the other's connections array.
 * Returns true if successful, false if already connected.
 */
export async function connectUsers(
  currentUserId: string,
  targetUserId: string
): Promise<boolean> {
  // Check if already connected
  const currentUser = await getUserById(currentUserId);
  if (!currentUser) throw new Error('Current user not found');

  if (currentUser.connections.includes(targetUserId)) {
    return false; // Already connected
  }

  // Add each user to the other's connections
  const currentUserRef = doc(db, 'users', currentUserId);
  const targetUserRef = doc(db, 'users', targetUserId);

  await updateDoc(currentUserRef, {
    connections: arrayUnion(targetUserId),
  });

  await updateDoc(targetUserRef, {
    connections: arrayUnion(currentUserId),
  });

  return true;
}

/**
 * Update user profile fields.
 */
export async function updateUserProfile(
  uid: string,
  updates: Partial<Pick<User, 'displayName' | 'avatarUrl'>>
): Promise<void> {
  const userRef = doc(db, 'users', uid);
  await updateDoc(userRef, {
    ...updates,
    lastSeen: serverTimestamp(),
  });
}

/**
 * Update user's online status.
 */
export async function updateOnlineStatus(
  uid: string,
  isOnline: boolean
): Promise<void> {
  const userRef = doc(db, 'users', uid);
  await updateDoc(userRef, {
    isOnline,
    lastSeen: serverTimestamp(),
  });
}

/**
 * Listen to a user's profile in real-time.
 */
export function subscribeToUser(
  uid: string,
  callback: (user: User | null) => void
): () => void {
  const userRef = doc(db, 'users', uid);
  return onSnapshot(userRef, (snapshot) => {
    if (snapshot.exists()) {
      callback({
        uid: snapshot.id,
        ...snapshot.data(),
      } as User);
    } else {
      callback(null);
    }
  });
}

/**
 * Get multiple users by their UIDs.
 */
export async function getUsersByIds(uids: string[]): Promise<Map<string, User>> {
  const users = new Map<string, User>();

  // Firestore doesn't support "in" queries with more than 30 items,
  // so we fetch individually (with Firestore cache this is fast)
  await Promise.all(
    uids.map(async (uid) => {
      const user = await getUserById(uid);
      if (user) {
        users.set(uid, user);
      }
    })
  );

  return users;
}
