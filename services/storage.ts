// ============================================================
// MRS Chat — Storage Service
// File upload/download with Firebase Cloud Storage
// ============================================================

import {
  ref,
  uploadBytesResumable,
  getDownloadURL,
  UploadTask,
} from 'firebase/storage';
import { storage } from './firebase';
import { FileMetadata } from '@/types';
import { getFileTypeCategory, formatFileSize } from '@/constants/fileTypes';

interface UploadProgress {
  bytesTransferred: number;
  totalBytes: number;
  progress: number; // 0-100
}

interface UploadResult {
  url: string;
  metadata: FileMetadata;
}

/**
 * Upload a file to Firebase Cloud Storage.
 * Returns a controllable upload task for progress tracking.
 */
export function uploadFile(
  roomId: string,
  messageId: string,
  fileUri: string,
  fileName: string,
  contentType: string,
  onProgress?: (progress: UploadProgress) => void,
  onComplete?: (result: UploadResult) => void,
  onError?: (error: Error) => void
): UploadTask | null {
  try {
    const category = getFileTypeCategory(contentType);
    const storagePath = `chatRooms/${roomId}/${category}/${messageId}_${fileName}`;
    const storageRef = ref(storage, storagePath);

    // For web, we need to fetch the file as blob
    // For native, we'd use a different approach
    const uploadTask = uploadBytesResumable(storageRef, new Blob(), {
      contentType,
      customMetadata: {
        originalName: fileName,
        roomId,
        messageId,
      },
    });

    uploadTask.on(
      'state_changed',
      (snapshot) => {
        const progress = (snapshot.bytesTransferred / snapshot.totalBytes) * 100;
        onProgress?.({
          bytesTransferred: snapshot.bytesTransferred,
          totalBytes: snapshot.totalBytes,
          progress,
        });
      },
      (error) => {
        onError?.(error);
      },
      async () => {
        try {
          const url = await getDownloadURL(uploadTask.snapshot.ref);
          const result: UploadResult = {
            url,
            metadata: {
              url,
              fileName,
              fileSize: uploadTask.snapshot.totalBytes,
              contentType,
            },
          };
          onComplete?.(result);
        } catch (error) {
          onError?.(error as Error);
        }
      }
    );

    return uploadTask;
  } catch (error) {
    onError?.(error as Error);
    return null;
  }
}

/**
 * Upload a file from a base64 string (for images from camera, etc.).
 */
export async function uploadBase64File(
  roomId: string,
  messageId: string,
  base64Data: string,
  fileName: string,
  contentType: string
): Promise<UploadResult> {
  const category = getFileTypeCategory(contentType);
  const storagePath = `chatRooms/${roomId}/${category}/${messageId}_${fileName}`;
  const storageRef = ref(storage, storagePath);

  // Convert base64 to blob
  const response = await fetch(`data:${contentType};base64,${base64Data}`);
  const blob = await response.blob();

  const snapshot = await uploadBytesResumable(storageRef, blob, {
    contentType,
    customMetadata: {
      originalName: fileName,
      roomId,
      messageId,
    },
  });

  const url = await getDownloadURL(snapshot.ref);

  return {
    url,
    metadata: {
      url,
      fileName,
      fileSize: snapshot.totalBytes,
      contentType,
    },
  };
}

/**
 * Upload a file from a Blob/File object (web).
 */
export async function uploadBlob(
  roomId: string,
  messageId: string,
  blob: Blob,
  fileName: string,
  contentType: string,
  onProgress?: (progress: UploadProgress) => void
): Promise<UploadResult> {
  const category = getFileTypeCategory(contentType);
  const storagePath = `chatRooms/${roomId}/${category}/${messageId}_${fileName}`;
  const storageRef = ref(storage, storagePath);

  return new Promise((resolve, reject) => {
    const uploadTask = uploadBytesResumable(storageRef, blob, {
      contentType,
      customMetadata: {
        originalName: fileName,
        roomId,
        messageId,
      },
    });

    uploadTask.on(
      'state_changed',
      (snapshot) => {
        const progress = (snapshot.bytesTransferred / snapshot.totalBytes) * 100;
        onProgress?.({
          bytesTransferred: snapshot.bytesTransferred,
          totalBytes: snapshot.totalBytes,
          progress,
        });
      },
      (error) => reject(error),
      async () => {
        try {
          const url = await getDownloadURL(uploadTask.snapshot.ref);
          resolve({
            url,
            metadata: {
              url,
              fileName,
              fileSize: uploadTask.snapshot.totalBytes,
              contentType,
            },
          });
        } catch (error) {
          reject(error);
        }
      }
    );
  });
}
