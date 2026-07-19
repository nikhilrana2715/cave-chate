// ============================================================
// MRS Chat — Call History Store (Zustand)
// Global call logs persistence linked with Firestore
// ============================================================

import { create } from 'zustand';
import { subscribeToCallLogs, addFirestoreCallLog, FirestoreCallLog } from '@/services/calls';

interface CallStore {
  logs: FirestoreCallLog[];
  subscriptionUnsubscribe: (() => void) | null;
  addLog: (log: Omit<FirestoreCallLog, 'id' | 'timestamp'>) => Promise<void>;
  subscribe: (userId: string) => void;
  unsubscribe: () => void;
  setLogs: (logs: FirestoreCallLog[]) => void;
}

export const useCallStore = create<CallStore>((set, get) => ({
  logs: [],
  subscriptionUnsubscribe: null,

  addLog: async (newLog) => {
    try {
      await addFirestoreCallLog(newLog);
    } catch (error) {
      console.error('Failed to write call log to Firestore:', error);
    }
  },

  setLogs: (logs) => set({ logs }),

  subscribe: (userId) => {
    const currentUnsubscribe = get().subscriptionUnsubscribe;
    if (currentUnsubscribe) {
      currentUnsubscribe();
    }

    const unsub = subscribeToCallLogs(userId, (logs) => {
      set({ logs });
    });

    set({ subscriptionUnsubscribe: unsub });
  },

  unsubscribe: () => {
    const currentUnsubscribe = get().subscriptionUnsubscribe;
    if (currentUnsubscribe) {
      currentUnsubscribe();
      set({ subscriptionUnsubscribe: null, logs: [] });
    }
  },
}));
