// ============================================================
// MRS Chat — Supported File Types & Mappings
// ============================================================

import { FilePickerOption } from '@/types';

export const FILE_SIZE_LIMIT = 25 * 1024 * 1024; // 25 MB

export const SUPPORTED_IMAGE_TYPES = [
  'image/jpeg',
  'image/png',
  'image/gif',
  'image/webp',
  'image/heic',
  'image/heif',
];

export const SUPPORTED_VIDEO_TYPES = [
  'video/mp4',
  'video/quicktime',
  'video/x-msvideo',
  'video/webm',
  'video/3gpp',
];

export const SUPPORTED_AUDIO_TYPES = [
  'audio/mpeg',
  'audio/mp3',
  'audio/wav',
  'audio/aac',
  'audio/x-m4a',
  'audio/ogg',
];

export const SUPPORTED_DOC_TYPES = [
  'application/pdf',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'application/vnd.ms-excel',
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  'application/vnd.ms-powerpoint',
  'application/vnd.openxmlformats-officedocument.presentationml.presentation',
  'text/plain',
  'text/csv',
];

export const FILE_TYPE_ICONS: Record<string, { icon: string; color: string }> = {
  'application/pdf': { icon: 'file-pdf-box', color: '#ef4444' },
  'application/msword': { icon: 'file-word-box', color: '#3b82f6' },
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document': {
    icon: 'file-word-box',
    color: '#3b82f6',
  },
  'application/vnd.ms-excel': { icon: 'file-excel-box', color: '#22c55e' },
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': {
    icon: 'file-excel-box',
    color: '#22c55e',
  },
  'application/vnd.ms-powerpoint': { icon: 'file-powerpoint-box', color: '#f97316' },
  'application/vnd.openxmlformats-officedocument.presentationml.presentation': {
    icon: 'file-powerpoint-box',
    color: '#f97316',
  },
  'text/plain': { icon: 'file-document-outline', color: '#a78bfa' },
  'text/csv': { icon: 'file-delimited-outline', color: '#22c55e' },
  default: { icon: 'file-outline', color: '#94a3b8' },
};

export const FILE_PICKER_OPTIONS: FilePickerOption[] = [
  { id: 'camera', label: 'Camera', icon: 'camera', type: 'camera' },
  { id: 'gallery', label: 'Gallery', icon: 'image-multiple', type: 'gallery' },
  { id: 'video', label: 'Video', icon: 'video', type: 'video' },
  { id: 'audio', label: 'Audio', icon: 'music-note', type: 'audio' },
  { id: 'document', label: 'Document', icon: 'file-document', type: 'document' },
  { id: 'file', label: 'File', icon: 'folder', type: 'file' },
];

export function getFileTypeCategory(contentType: string): 'image' | 'video' | 'audio' | 'file' {
  if (SUPPORTED_IMAGE_TYPES.includes(contentType)) return 'image';
  if (SUPPORTED_VIDEO_TYPES.includes(contentType)) return 'video';
  if (SUPPORTED_AUDIO_TYPES.includes(contentType)) return 'audio';
  return 'file';
}

export function getFileIcon(contentType: string) {
  return FILE_TYPE_ICONS[contentType] || FILE_TYPE_ICONS['default'];
}

export function formatFileSize(bytes: number): string {
  if (bytes === 0) return '0 B';
  const k = 1024;
  const sizes = ['B', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
}
