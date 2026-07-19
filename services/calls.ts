// ============================================================
// MRS Chat — Calls Service
// Real-time call history sync using Firestore
// ============================================================

import {
  collection,
  doc,
  addDoc,
  query,
  where,
  orderBy,
  onSnapshot,
  serverTimestamp,
} from 'firebase/firestore';
import { db } from './firebase';

export interface FirestoreCallLog {
  id?: string;
  callerId: string;
  callerName: string;
  receiverId: string;
  receiverName: string;
  callerAvatar: string | null;
  receiverAvatar: string | null;
  type: 'voice' | 'video';
  duration: number; // in seconds
  status: 'completed' | 'missed' | 'declined';
  timestamp: any;
  participants: string[];
}

/**
 * Add a new call log entry in Firestore.
 */
export async function addFirestoreCallLog(
  log: Omit<FirestoreCallLog, 'timestamp'>
): Promise<string> {
  const callsRef = collection(db, 'calls');
  const docRef = await addDoc(callsRef, {
    ...log,
    timestamp: serverTimestamp(),
  });
  return docRef.id;
}

/**
 * Subscribe to call logs where the user is a participant.
 */
export function subscribeToCallLogs(
  userId: string,
  callback: (logs: FirestoreCallLog[]) => void
): () => void {
  const callsRef = collection(db, 'calls');
  const q = query(
    callsRef,
    where('participants', 'array-contains', userId)
  );

  return onSnapshot(q, (snapshot) => {
    const logs: FirestoreCallLog[] = [];
    snapshot.forEach((docSnap) => {
      logs.push({
        id: docSnap.id,
        ...docSnap.data(),
      } as FirestoreCallLog);
    });

    // Sort by timestamp (most recent first)
    logs.sort((a, b) => {
      const timeA = a.timestamp?.toMillis?.() || 0;
      const timeB = b.timestamp?.toMillis?.() || 0;
      return timeB - timeA;
    });

    callback(logs);
  });
}
