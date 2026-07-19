// ============================================================
// MRS Chat — Avatar Component
// User avatar with online status indicator and initials fallback
// ============================================================

import React from 'react';
import { StyleSheet, View, Text, Image } from 'react-native';
import { theme } from '@/constants/theme';
import { getInitials } from '@/utils/formatters';

interface AvatarProps {
  name: string;
  avatarUrl?: string | null;
  size?: number;
  showStatus?: boolean;
  isOnline?: boolean;
}

export default function Avatar({
  name,
  avatarUrl,
  size = 48,
  showStatus = false,
  isOnline = false,
}: AvatarProps) {
  const initials = getInitials(name);
  const fontSize = size * 0.38;
  const statusSize = Math.max(size * 0.26, 12);
  const statusBorder = Math.max(statusSize * 0.2, 2);

  return (
    <View style={[styles.container, { width: size, height: size }]}>
      {avatarUrl ? (
        <Image
          source={{ uri: avatarUrl }}
          style={[
            styles.image,
            {
              width: size,
              height: size,
              borderRadius: size / 2,
            },
          ]}
        />
      ) : (
        <View
          style={[
            styles.initialsContainer,
            {
              width: size,
              height: size,
              borderRadius: size / 2,
            },
          ]}
        >
          <Text style={[styles.initialsText, { fontSize }]}>
            {initials}
          </Text>
        </View>
      )}

      {/* Glass border ring */}
      <View
        style={[
          styles.borderRing,
          {
            width: size,
            height: size,
            borderRadius: size / 2,
          },
        ]}
      />

      {/* Online status dot */}
      {showStatus && (
        <View
          style={[
            styles.statusDot,
            {
              width: statusSize,
              height: statusSize,
              borderRadius: statusSize / 2,
              borderWidth: statusBorder,
              backgroundColor: isOnline
                ? theme.colors.online
                : theme.colors.offline,
              bottom: 0,
              right: 0,
            },
          ]}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'relative',
  },
  image: {
    resizeMode: 'cover',
  },
  initialsContainer: {
    backgroundColor: 'rgba(124, 58, 237, 0.3)',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: 'rgba(124, 58, 237, 0.4)',
  },
  initialsText: {
    color: theme.colors.accent.primaryLight,
    fontWeight: '700',
    letterSpacing: 1,
  },
  borderRing: {
    position: 'absolute',
    top: 0,
    left: 0,
    borderWidth: 1.5,
    borderColor: 'rgba(255, 255, 255, 0.15)',
  },
  statusDot: {
    position: 'absolute',
    borderColor: theme.colors.background.primary,
  },
});
