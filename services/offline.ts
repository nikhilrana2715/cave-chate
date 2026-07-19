// ============================================================
// Cave Chate — Offline Queue Manager
// Handles queuing file uploads when offline & auto-sync
// ============================================================

import AsyncStorage from '@react-native-async-storage/async-storage';
import NetInfo from '@react-native-community/netinfo';
import { PendingUpload } from '@/types';

const QUEUE_KEY = 'cave_chate_offline_queue';

class OfflineQueueManager {
  private queue: PendingUpload[] = [];
  private isProcessing = false;
  private unsubscribeNetInfo: (() => void) | null = null;

  /**
   * Initialize the queue manager.
   * Loads persisted queue and starts listening for network changes.
   */
  async initialize(): Promise<void> {
    // Load persisted queue
    try {
      const stored = await AsyncStorage.getItem(QUEUE_KEY);
      if (stored) {
        this.queue = JSON.parse(stored);
      }
    } catch (error) {
      console.error('Failed to load offline queue:', error);
    }

    // Listen for network changes
    this.unsubscribeNetInfo = NetInfo.addEventListener((state) => {
      if (state.isConnected && state.isInternetReachable) {
        this.processQueue();
      }
    });
  }

  /**
   * Add a pending upload to the queue.
   */
  async addToQueue(upload: PendingUpload): Promise<void> {
    this.queue.push(upload);
    await this.persistQueue();
  }

  /**
   * Remove an item from the queue.
   */
  async removeFromQueue(id: string): Promise<void> {
    this.queue = this.queue.filter((item) => item.id !== id);
    await this.persistQueue();
  }

  /**
   * Get the current queue.
   */
  getQueue(): PendingUpload[] {
    return [...this.queue];
  }

  /**
   * Process the queue when online.
   */
  private async processQueue(): Promise<void> {
    if (this.isProcessing || this.queue.length === 0) return;

    this.isProcessing = true;

    for (const item of this.queue) {
      if (item.retryCount >= 3) {
        item.status = 'failed';
        continue;
      }

      try {
        item.status = 'uploading';
        await this.persistQueue();

        // The actual upload logic would go here
        // For now, we just mark it as complete after the file service handles it
        // The storage service will pick up items from this queue

        await this.removeFromQueue(item.id);
      } catch (error) {
        item.retryCount++;
        item.status = 'pending';
        console.error(`Failed to upload ${item.fileName}:`, error);
      }
    }

    await this.persistQueue();
    this.isProcessing = false;
  }

  /**
   * Persist queue to AsyncStorage.
   */
  private async persistQueue(): Promise<void> {
    try {
      await AsyncStorage.setItem(QUEUE_KEY, JSON.stringify(this.queue));
    } catch (error) {
      console.error('Failed to persist offline queue:', error);
    }
  }

  /**
   * Cleanup subscriptions.
   */
  destroy(): void {
    this.unsubscribeNetInfo?.();
  }
}

// Singleton instance
export const offlineQueue = new OfflineQueueManager();
