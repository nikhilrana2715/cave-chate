// ============================================================
// click Chat — useUserCode Hook
// Lookup and connection logic using unique 10-digit codes
// ============================================================

import { useState, useCallback } from 'react';
import { useAuthStore } from '@/stores/authStore';
import { getUserByCode, connectUsers } from '@/services/users';
import { getOrCreateChatRoom } from '@/services/chat';
import { User } from '@/types';

export function useUserCode() {
  const currentUser = useAuthStore((state) => state.user);
  const [isSearching, setIsSearching] = useState(false);
  const [isConnecting, setIsConnecting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const searchCode = useCallback(
    async (code: string): Promise<User | null> => {
      setIsSearching(true);
      setError(null);
      try {
        const cleanCode = code.replace(/[-\s]/g, '');
        if (currentUser && cleanCode === currentUser.userCode) {
          setError("That's your own code!");
          setIsSearching(false);
          return null;
        }
        const user = await getUserByCode(cleanCode);
        if (!user) {
          setError('No user found with this code.');
        }
        return user;
      } catch (err) {
        setError('Error searching user code.');
        return null;
      } finally {
        setIsSearching(false);
      }
    },
    [currentUser]
  );

  const connectWithUser = useCallback(
    async (targetUserId: string): Promise<string | null> => {
      if (!currentUser) return null;
      setIsConnecting(true);
      setError(null);
      try {
        await connectUsers(currentUser.uid, targetUserId);
        const room = await getOrCreateChatRoom(currentUser.uid, targetUserId);
        return room.id;
      } catch (err) {
        setError('Failed to connect with user.');
        return null;
      } finally {
        setIsConnecting(false);
      }
    },
    [currentUser]
  );

  return {
    isSearching,
    isConnecting,
    error,
    searchCode,
    connectWithUser,
  };
}
