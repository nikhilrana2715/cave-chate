// ============================================================
// MRS Chat — FilePickerModal Component
// Glass bottom sheet with file type selection grid
// ============================================================

import React from 'react';
import { StyleSheet, View, Text, Pressable, Platform } from 'react-native';
import Animated, {
  FadeInUp,
  useSharedValue,
  useAnimatedStyle,
  withSpring,
} from 'react-native-reanimated';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import * as DocumentPicker from 'expo-document-picker';
import GlassModal from '@/components/ui/GlassModal';
import { theme } from '@/constants/theme';
import { FILE_PICKER_OPTIONS } from '@/constants/fileTypes';

interface FilePickerModalProps {
  visible: boolean;
  onClose: () => void;
  onFilePicked: (file: {
    uri: string;
    fileName: string;
    contentType: string;
    fileSize: number;
  }) => void;
}

const OPTION_COLORS: Record<string, string> = {
  camera: '#ef4444',
  gallery: '#8b5cf6',
  video: '#06b6d4',
  audio: '#f59e0b',
  document: '#3b82f6',
  file: '#22c55e',
};

export default function FilePickerModal({
  visible,
  onClose,
  onFilePicked,
}: FilePickerModalProps) {
  const handleOptionPress = async (type: string) => {
    try {
      let result;

      switch (type) {
        case 'camera':
          result = await ImagePicker.launchCameraAsync({
            mediaTypes: ['images'],
            quality: 0.3,
          });
          if (!result.canceled && result.assets[0]) {
            const asset = result.assets[0];
            onFilePicked({
              uri: asset.uri,
              fileName: asset.fileName || `photo_${Date.now()}.jpg`,
              contentType: asset.mimeType || 'image/jpeg',
              fileSize: asset.fileSize || 0,
            });
          }
          break;

        case 'gallery':
          result = await ImagePicker.launchImageLibraryAsync({
            mediaTypes: ['images'],
            quality: 0.3,
            allowsMultipleSelection: false,
          });
          if (!result.canceled && result.assets[0]) {
            const asset = result.assets[0];
            onFilePicked({
              uri: asset.uri,
              fileName: asset.fileName || `image_${Date.now()}.jpg`,
              contentType: asset.mimeType || 'image/jpeg',
              fileSize: asset.fileSize || 0,
            });
          }
          break;

        case 'video':
          result = await ImagePicker.launchImageLibraryAsync({
            mediaTypes: ['videos'],
            quality: 0.7,
          });
          if (!result.canceled && result.assets[0]) {
            const asset = result.assets[0];
            onFilePicked({
              uri: asset.uri,
              fileName: asset.fileName || `video_${Date.now()}.mp4`,
              contentType: asset.mimeType || 'video/mp4',
              fileSize: asset.fileSize || 0,
            });
          }
          break;

        case 'document':
          const docResult = await DocumentPicker.getDocumentAsync({
            type: [
              'application/pdf',
              'application/msword',
              'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
              'application/vnd.ms-excel',
              'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
              'application/vnd.ms-powerpoint',
              'application/vnd.openxmlformats-officedocument.presentationml.presentation',
            ],
            copyToCacheDirectory: true,
          });
          if (!docResult.canceled && docResult.assets[0]) {
            const asset = docResult.assets[0];
            onFilePicked({
              uri: asset.uri,
              fileName: asset.name,
              contentType: asset.mimeType || 'application/octet-stream',
              fileSize: asset.size || 0,
            });
          }
          break;

        case 'audio':
          const audioResult = await DocumentPicker.getDocumentAsync({
            type: ['audio/*'],
            copyToCacheDirectory: true,
          });
          if (!audioResult.canceled && audioResult.assets[0]) {
            const asset = audioResult.assets[0];
            onFilePicked({
              uri: asset.uri,
              fileName: asset.name,
              contentType: asset.mimeType || 'audio/mpeg',
              fileSize: asset.size || 0,
            });
          }
          break;

        case 'file':
          const fileResult = await DocumentPicker.getDocumentAsync({
            type: ['*/*'],
            copyToCacheDirectory: true,
          });
          if (!fileResult.canceled && fileResult.assets[0]) {
            const asset = fileResult.assets[0];
            onFilePicked({
              uri: asset.uri,
              fileName: asset.name,
              contentType: asset.mimeType || 'application/octet-stream',
              fileSize: asset.size || 0,
            });
          }
          break;
      }

      onClose();
    } catch (error) {
      console.error('File picker error:', error);
    }
  };

  return (
    <GlassModal visible={visible} onClose={onClose} title="Share">
      <View style={styles.grid}>
        {FILE_PICKER_OPTIONS.map((option, index) => (
          <Animated.View
            key={option.id}
            entering={FadeInUp.delay(index * 80).springify()}
          >
            <Pressable
              onPress={() => handleOptionPress(option.type)}
              style={({ pressed }) => [
                styles.option,
                pressed && styles.optionPressed,
              ]}
            >
              <View
                style={[
                  styles.iconCircle,
                  { backgroundColor: `${OPTION_COLORS[option.type]}20` },
                ]}
              >
                <MaterialCommunityIcons
                  name={option.icon as any}
                  size={28}
                  color={OPTION_COLORS[option.type]}
                />
              </View>
              <Text style={styles.optionLabel}>{option.label}</Text>
            </Pressable>
          </Animated.View>
        ))}
      </View>
    </GlassModal>
  );
}

const styles = StyleSheet.create({
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-around',
    gap: theme.spacing.lg,
  },
  option: {
    alignItems: 'center',
    width: 80,
    gap: theme.spacing.sm,
  },
  optionPressed: {
    opacity: 0.7,
  },
  iconCircle: {
    width: 56,
    height: 56,
    borderRadius: 28,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
  },
  optionLabel: {
    fontSize: theme.typography.sizes.xs,
    color: theme.colors.text.secondary,
    fontWeight: '500',
  },
});
