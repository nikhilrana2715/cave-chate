// ============================================================
// click Chat — FilePreview Component
// Displays file layout card with file info and download link
// ============================================================

import React from 'react';
import { StyleSheet, View, Text, Pressable, Linking } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { theme } from '@/constants/theme';
import { getFileIcon, formatFileSize } from '@/constants/fileTypes';
import { FileMetadata } from '@/types';

interface FilePreviewProps {
  metadata: FileMetadata;
  onPress?: () => void;
}

export default function FilePreview({ metadata, onPress }: FilePreviewProps) {
  const { contentType, fileName, fileSize, url } = metadata;
  const fileIcon = getFileIcon(contentType);

  const handlePress = () => {
    if (onPress) {
      onPress();
    } else if (url) {
      Linking.openURL(url).catch(console.error);
    }
  };

  return (
    <Pressable
      onPress={handlePress}
      style={({ pressed }) => [
        styles.container,
        pressed && styles.pressed,
      ]}
    >
      <View
        style={[
          styles.iconContainer,
          { backgroundColor: `${fileIcon.color}15` },
        ]}
      >
        <MaterialCommunityIcons
          name={fileIcon.icon as any}
          size={28}
          color={fileIcon.color}
        />
      </View>
      <View style={styles.details}>
        <Text style={styles.name} numberOfLines={1}>
          {fileName}
        </Text>
        <Text style={styles.size}>{formatFileSize(fileSize)}</Text>
      </View>
      <MaterialCommunityIcons
        name="cloud-download-outline"
        size={22}
        color={theme.colors.text.muted}
      />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.04)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.08)',
    borderRadius: theme.borderRadius.md,
    padding: theme.spacing.sm,
    gap: theme.spacing.md,
  },
  pressed: {
    opacity: 0.8,
  },
  iconContainer: {
    width: 44,
    height: 44,
    borderRadius: theme.borderRadius.sm,
    justifyContent: 'center',
    alignItems: 'center',
  },
  details: {
    flex: 1,
  },
  name: {
    fontSize: theme.typography.sizes.sm,
    fontWeight: '500',
    color: theme.colors.text.primary,
  },
  size: {
    fontSize: theme.typography.sizes.xs,
    color: theme.colors.text.muted,
    marginTop: 2,
  },
});
