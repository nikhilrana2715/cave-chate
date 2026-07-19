// ============================================================
// click Chat — useFileUpload Hook
// Handles file uploading state and background task queueing
// ============================================================

import { useState, useCallback } from 'react';
import { uploadBlob } from '@/services/storage';
import { sendMessage } from '@/services/chat';
import { useAuthStore } from '@/stores/authStore';
import { FileMetadata } from '@/types';
import { getFileTypeCategory } from '@/constants/fileTypes';

export function useFileUpload() {
  const user = useAuthStore((state) => state.user);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);

  const uploadAndSend = useCallback(
    async (
      roomId: string,
      file: {
        uri: string;
        fileName: string;
        contentType: string;
        fileSize: number;
      }
    ) => {
      if (!user) return;
      setIsUploading(true);
      setUploadProgress(0);

      try {
        // Fetch blob from local URI
        const response = await fetch(file.uri);
        const blob = await response.blob();

        const category = getFileTypeCategory(file.contentType);

        // Pre-create message with sending state
        const messageId = await sendMessage(
          roomId,
          user.uid,
          '',
          category,
          {
            url: file.uri, // Local preview url
            fileName: file.fileName,
            fileSize: file.fileSize,
            contentType: file.contentType,
          }
        );

        // Upload to storage
        const result = await uploadBlob(
          roomId,
          messageId,
          blob,
          file.fileName,
          file.contentType,
          (progress) => {
            setUploadProgress(Math.round(progress.progress));
          }
        );

        // Update message with remote storage URL
        await sendMessage(roomId, user.uid, '', category, result.metadata);

      } catch (error) {
        console.error('File upload failed:', error);
      } finally {
        setIsUploading(false);
        setUploadProgress(0);
      }
    },
    [user]
  );

  return {
    isUploading,
    uploadProgress,
    uploadAndSend,
  };
}
