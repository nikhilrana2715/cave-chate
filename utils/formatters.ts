// ============================================================
// MRS Chat — Utility Formatters
// ============================================================

import { Timestamp } from 'firebase/firestore';

/**
 * Format a Firestore Timestamp for chat list display.
 * Today → "2:30 PM"
 * Yesterday → "Yesterday"
 * This week → "Mon", "Tue"...
 * Older → "12/25/2024"
 */
export function formatChatListTime(timestamp: Timestamp | null): string {
  if (!timestamp) return '';

  const date = timestamp.toDate();
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

  if (diffDays === 0) {
    // Today → show time
    return date.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
  } else if (diffDays === 1) {
    return 'Yesterday';
  } else if (diffDays < 7) {
    // This week → day name
    return date.toLocaleDateString([], { weekday: 'short' });
  } else {
    // Older → date
    return date.toLocaleDateString([], {
      month: 'numeric',
      day: 'numeric',
      year: '2-digit',
    });
  }
}

/**
 * Format a Firestore Timestamp for message bubble display.
 * → "2:30 PM"
 */
export function formatMessageTime(timestamp: Timestamp | null): string {
  if (!timestamp) return '';
  const date = timestamp.toDate();
  return date.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
}

/**
 * Format a date for message group headers.
 * Today → "Today"
 * Yesterday → "Yesterday"
 * This year → "January 15"
 * Older → "January 15, 2024"
 */
export function formatMessageDate(timestamp: Timestamp | null): string {
  if (!timestamp) return '';

  const date = timestamp.toDate();
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

  if (diffDays === 0) return 'Today';
  if (diffDays === 1) return 'Yesterday';

  const sameYear = date.getFullYear() === now.getFullYear();
  return date.toLocaleDateString([], {
    month: 'long',
    day: 'numeric',
    ...(sameYear ? {} : { year: 'numeric' }),
  });
}

/**
 * Format "last seen" timestamp.
 * Online → null (show "online" badge instead)
 * Just now → "last seen just now"
 * Minutes → "last seen 5 min ago"
 * Today → "last seen today at 2:30 PM"
 * Yesterday → "last seen yesterday at 2:30 PM"
 */
export function formatLastSeen(timestamp: Timestamp | null): string {
  if (!timestamp) return 'Offline';

  const date = timestamp.toDate();
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffMin = Math.floor(diffMs / (1000 * 60));
  const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

  if (diffMin < 1) return 'last seen just now';
  if (diffMin < 60) return `last seen ${diffMin} min ago`;
  if (diffDays === 0) {
    const time = date.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
    return `last seen today at ${time}`;
  }
  if (diffDays === 1) {
    const time = date.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
    return `last seen yesterday at ${time}`;
  }

  return `last seen ${date.toLocaleDateString([], {
    month: 'short',
    day: 'numeric',
  })}`;
}

/**
 * Truncate text with ellipsis.
 */
export function truncateText(text: string, maxLength: number): string {
  if (text.length <= maxLength) return text;
  return text.slice(0, maxLength - 1) + '…';
}

/**
 * Get initials from a display name.
 */
export function getInitials(name: string): string {
  if (!name) return '?';
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0][0].toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}
