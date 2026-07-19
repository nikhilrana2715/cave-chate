// ============================================================
// MRS Chat — MessageBubble Component
// Glass-styled message bubble with file previews & read receipts
// ============================================================

import React from 'react';
import {
  StyleSheet,
  View,
  Text,
  Image,
  Pressable,
  Linking,
  Platform,
} from 'react-native';
import Animated, { FadeInUp } from 'react-native-reanimated';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import GlassButton from '@/components/ui/GlassButton';
import { theme } from '@/constants/theme';
import { Message } from '@/types';
import { formatMessageTime } from '@/utils/formatters';
import { getFileIcon, formatFileSize, getFileTypeCategory } from '@/constants/fileTypes';

interface MessageBubbleProps {
  message: Message;
  isMine: boolean;
  showAvatar?: boolean;
  index: number;
}

export default function MessageBubble({
  message,
  isMine,
  showAvatar = false,
  index,
}: MessageBubbleProps) {
  const statusIcon =
    message.status === 'read'
      ? 'check-all'
      : message.status === 'delivered'
      ? 'check-all'
      : message.status === 'sent'
      ? 'check'
      : 'clock-outline';

  const statusColor =
    message.status === 'read'
      ? theme.colors.accent.secondary
      : theme.colors.text.muted;

  const renderFileContent = () => {
    if (!message.fileMetadata) return null;
    const { contentType, fileName, fileSize, url } = message.fileMetadata;

    const handleDownload = () => {
      if (!url) return;
      if (Platform.OS === 'web') {
        try {
          if (url.startsWith('data:')) {
            // Convert Base64 Data URL to Blob
            const parts = url.split(',');
            const mimeMatch = parts[0].match(/:(.*?);/);
            const mime = mimeMatch ? mimeMatch[1] : 'application/octet-stream';
            const bstr = atob(parts[1]);
            let n = bstr.length;
            const u8arr = new Uint8Array(n);
            while (n--) {
              u8arr[n] = bstr.charCodeAt(n);
            }
            const blob = new Blob([u8arr], { type: mime });
            const blobUrl = URL.createObjectURL(blob);

            const link = document.createElement('a');
            link.href = blobUrl;
            link.download = fileName;
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);

            setTimeout(() => {
              URL.revokeObjectURL(blobUrl);
            }, 150);
          } else {
            const link = document.createElement('a');
            link.href = url;
            link.download = fileName;
            link.target = '_blank';
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
          }
        } catch (error) {
          console.error('Blob download failed, falling back to direct window open:', error);
          window.open(url, '_blank');
        }
      } else {
        Linking.openURL(url).catch((err) => console.error('Error opening link:', err));
      }
    };

    const category = getFileTypeCategory(contentType);

    if (category === 'image') {
      return (
        <View style={styles.imageContainer}>
          {Platform.OS === 'web' ? (
            <Pressable onPress={handleDownload}>
              <img
                src={url}
                alt={fileName}
                style={{
                  width: '100%',
                  maxWidth: '220px',
                  maxHeight: '180px',
                  borderRadius: '12px',
                  objectFit: 'cover',
                  cursor: 'pointer',
                  border: '1px solid rgba(255,255,255,0.1)'
                }}
              />
            </Pressable>
          ) : (
            <Pressable
              onPress={handleDownload}
              style={styles.imageContainer}
            >
              <Image
                source={{ uri: url }}
                style={styles.imagePreview}
                resizeMode="cover"
              />
            </Pressable>
          )}
        </View>
      );
    }

    if (category === 'video') {
      return (
        <View style={styles.videoContainer}>
          {Platform.OS === 'web' ? (
            <View style={{ gap: theme.spacing.xs }}>
              <video
                src={url}
                controls
                style={{
                  width: '220px',
                  height: '150px',
                  borderRadius: '12px',
                  backgroundColor: '#000'
                }}
              />
              <GlassButton
                title="Download Video"
                onPress={handleDownload}
                size="sm"
                icon="download"
                variant="secondary"
              />
            </View>
          ) : (
            <Pressable
              onPress={handleDownload}
              style={styles.videoPlayOverlay}
            >
              <MaterialCommunityIcons
                name="play-circle"
                size={48}
                color="rgba(255,255,255,0.9)"
              />
              <Text style={styles.videoLabel}>{fileName}</Text>
            </Pressable>
          )}
        </View>
      );
    }

    if (category === 'audio') {
      return (
        <View style={styles.audioContainer}>
          {Platform.OS === 'web' ? (
            <View style={{ gap: theme.spacing.xs }}>
              <audio
                src={url}
                controls
                style={{ width: '220px', height: '40px' }}
              />
              <GlassButton
                title="Download Audio"
                onPress={handleDownload}
                size="sm"
                icon="download"
                variant="secondary"
              />
            </View>
          ) : (
            <Pressable
              onPress={handleDownload}
              style={{ flexDirection: 'row', alignItems: 'center', gap: theme.spacing.sm }}
            >
              <MaterialCommunityIcons
                name="music-note"
                size={24}
                color={theme.colors.accent.primaryLight}
              />
              <View style={styles.audioWaveform}>
                {Array.from({ length: 20 }).map((_, i) => (
                  <View
                    key={i}
                    style={[
                      styles.waveBar,
                      {
                        height: 4 + Math.random() * 16,
                        backgroundColor: isMine
                          ? theme.colors.accent.primaryLight
                          : theme.colors.text.muted,
                      },
                    ]}
                  />
                ))}
              </View>
              <Text style={styles.audioDuration}>
                {formatFileSize(fileSize)}
              </Text>
            </Pressable>
          )}
        </View>
      );
    }

    // Generic file card
    const fileIcon = getFileIcon(contentType);
    return (
      <Pressable
        onPress={handleDownload}
        style={styles.fileCard}
      >
        <MaterialCommunityIcons
          name={fileIcon.icon as any}
          size={36}
          color={fileIcon.color}
        />
        <View style={styles.fileInfo}>
          <Text style={styles.fileName} numberOfLines={1}>
            {fileName}
          </Text>
          <Text style={styles.fileSize}>{formatFileSize(fileSize)}</Text>
        </View>
        <MaterialCommunityIcons
          name="download"
          size={20}
          color={theme.colors.text.muted}
        />
      </Pressable>
    );
  };

  return (
    <Animated.View
      entering={FadeInUp.delay(Math.min(index * 30, 300)).duration(300).springify()}
      style={[
        styles.wrapper,
        isMine ? styles.wrapperRight : styles.wrapperLeft,
      ]}
    >
      <View
        style={[
          styles.bubble,
          isMine ? styles.bubbleSent : styles.bubbleReceived,
          Platform.OS === 'web' && {
            // @ts-ignore
            backdropFilter: 'blur(8px)',
            WebkitBackdropFilter: 'blur(8px)',
          },
        ]}
      >
        {/* File content */}
        {message.type !== 'text' && renderFileContent()}

        {/* Text */}
        {message.text ? (
          <Text
            style={[
              styles.text,
              isMine && styles.textSent,
            ]}
          >
            {message.text}
          </Text>
        ) : null}

        {/* Footer: time + status */}
        <View style={styles.footer}>
          <Text style={styles.time}>
            {formatMessageTime(message.createdAt)}
          </Text>
          {isMine && (
            <MaterialCommunityIcons
              name={statusIcon}
              size={14}
              color={statusColor}
              style={styles.statusIcon}
            />
          )}
        </View>
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    paddingHorizontal: theme.spacing.md,
    marginVertical: 2,
  },
  wrapperRight: {
    alignItems: 'flex-end',
  },
  wrapperLeft: {
    alignItems: 'flex-start',
  },
  bubble: {
    maxWidth: '80%',
    minWidth: 80,
    borderRadius: theme.borderRadius.xl,
    padding: theme.spacing.md,
    borderWidth: 1,
  },
  bubbleSent: {
    backgroundColor: theme.colors.bubble.sent,
    borderColor: theme.colors.bubble.sentBorder,
    borderBottomRightRadius: 6,
  },
  bubbleReceived: {
    backgroundColor: theme.colors.bubble.received,
    borderColor: theme.colors.bubble.receivedBorder,
    borderBottomLeftRadius: 6,
  },
  text: {
    fontSize: theme.typography.sizes.base,
    color: theme.colors.text.primary,
    lineHeight: 22,
  },
  textSent: {
    color: '#f0e6ff',
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    alignItems: 'center',
    marginTop: 4,
  },
  time: {
    fontSize: 10,
    color: theme.colors.text.muted,
  },
  statusIcon: {
    marginLeft: 4,
  },

  // Image
  imageContainer: {
    borderRadius: theme.borderRadius.md,
    overflow: 'hidden',
    marginBottom: theme.spacing.sm,
  },
  imagePreview: {
    width: 220,
    height: 180,
    borderRadius: theme.borderRadius.md,
  },

  // Video
  videoContainer: {
    backgroundColor: 'rgba(0,0,0,0.3)',
    borderRadius: theme.borderRadius.md,
    height: 150,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: theme.spacing.sm,
  },
  videoPlayOverlay: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  videoLabel: {
    fontSize: theme.typography.sizes.xs,
    color: theme.colors.text.muted,
    marginTop: theme.spacing.xs,
  },

  // Audio
  audioContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.sm,
    marginBottom: theme.spacing.sm,
    minWidth: 200,
  },
  audioWaveform: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
    height: 24,
  },
  waveBar: {
    width: 3,
    borderRadius: 1.5,
    opacity: 0.7,
  },
  audioDuration: {
    fontSize: theme.typography.sizes.xs,
    color: theme.colors.text.muted,
  },

  // File Card
  fileCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.05)',
    borderRadius: theme.borderRadius.md,
    padding: theme.spacing.md,
    marginBottom: theme.spacing.sm,
    gap: theme.spacing.md,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
  },
  fileInfo: {
    flex: 1,
  },
  fileName: {
    fontSize: theme.typography.sizes.sm,
    color: theme.colors.text.primary,
    fontWeight: '500',
  },
  fileSize: {
    fontSize: theme.typography.sizes.xs,
    color: theme.colors.text.muted,
    marginTop: 2,
  },
});
