// ============================================================
// MRS Chat — Auth Store (Zustand)
// Global authentication state management
// ============================================================

import { create } from 'zustand';
import { User } from '@/types';
import {
  registerUser,
  loginUser,
  signOut as authSignOut,
  getUserProfile,
  onAuthChange,
} from '@/services/auth';

interface AuthStore {
  user: User | null;
  isLoading: boolean;
  isInitialized: boolean;
  error: string | null;

  // Actions
  register: (email: string, password: string, displayName: string) => Promise<void>;
  login: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  clearError: () => void;
  setUser: (user: User | null) => void;
  initializeAuth: () => () => void;
}

export const useAuthStore = create<AuthStore>((set, get) => ({
  user: null,
  isLoading: false,
  isInitialized: false,
  error: null,

  register: async (email, password, displayName) => {
    set({ isLoading: true, error: null });
    try {
      const user = await registerUser(email, password, displayName);
      set({ user, isLoading: false });
    } catch (error: any) {
      const message = getAuthErrorMessage(error.code || error.message);
      set({ error: message, isLoading: false });
      throw error;
    }
  },

  login: async (email, password) => {
    set({ isLoading: true, error: null });
    try {
      const user = await loginUser(email, password);
      set({ user, isLoading: false });
    } catch (error: any) {
      const message = getAuthErrorMessage(error.code || error.message);
      set({ error: message, isLoading: false });
      throw error;
    }
  },

  logout: async () => {
    set({ isLoading: true });
    try {
      await authSignOut();
      set({ user: null, isLoading: false });
    } catch (error: any) {
      set({ error: error.message, isLoading: false });
    }
  },

  clearError: () => set({ error: null }),

  setUser: (user) => set({ user }),

  initializeAuth: () => {
    const unsubscribe = onAuthChange(async (firebaseUser) => {
      if (firebaseUser) {
        try {
          const profile = await getUserProfile(firebaseUser.uid);
          set({ user: profile, isInitialized: true, isLoading: false });
        } catch {
          set({ user: null, isInitialized: true, isLoading: false });
        }
      } else {
        set({ user: null, isInitialized: true, isLoading: false });
      }
    });

    return unsubscribe;
  },
}));

/**
 * Map Firebase auth error codes to user-friendly messages.
 */
function getAuthErrorMessage(errorCode: string): string {
  const messages: Record<string, string> = {
    'auth/email-already-in-use': 'This email is already registered. Try logging in instead.',
    'auth/invalid-email': 'Please enter a valid email address.',
    'auth/weak-password': 'Password should be at least 6 characters long.',
    'auth/user-not-found': 'No account found with this email. Please register first.',
    'auth/wrong-password': 'Incorrect password. Please try again.',
    'auth/invalid-credential': 'Invalid email or password. Please try again.',
    'auth/too-many-requests': 'Too many failed attempts. Please try again later.',
    'auth/network-request-failed': 'Network error. Please check your internet connection.',
  };

  return messages[errorCode] || 'An unexpected error occurred. Please try again.';
}
