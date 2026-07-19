// ============================================================
// click Chat — OfflineBanner Component
// Slides down a glass offline status banner when disconnected
// ============================================================

import React, { useEffect } from 'react';
import { StyleSheet, Text, View, Platform } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  withSpring,
} from 'react-native-reanimated';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useNetworkStatus } from '@/hooks/useNetworkStatus';
import { theme } from '@/constants/theme';

export default function OfflineBanner() {
  const { isConnected } = useNetworkStatus();
  const translateY = useSharedValue(-100);

  useEffect(() => {
    if (!isConnected) {
      translateY.value = withSpring(0, { damping: 12 });
    } else {
      translateY.value = withTiming(-100, { duration: 300 });
    }
  }, [isConnected]);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: translateY.value }],
  }));

  if (isConnected) return null;

  return (
    <Animated.View
      style={[
        styles.container,
        animatedStyle,
        Platform.OS === 'web' && {
          // @ts-ignore
          backdropFilter: 'blur(10px)',
          WebkitBackdropFilter: 'blur(10px)',
        },
      ]}
    >
      <View style={styles.content}>
        <MaterialCommunityIcons
          name="wifi-off"
          size={16}
          color={theme.colors.warning}
        />
        <Text style={styles.text}>
          Offline Mode — messages will sync when you reconnect
        </Text>
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    top: Platform.OS === 'ios' ? 50 : 30,
    left: theme.spacing.lg,
    right: theme.spacing.lg,
    backgroundColor: 'rgba(245, 158, 11, 0.15)',
    borderWidth: 1,
    borderColor: 'rgba(245, 158, 11, 0.3)',
    borderRadius: theme.borderRadius.md,
    paddingVertical: theme.spacing.sm,
    paddingHorizontal: theme.spacing.md,
    zIndex: 10000,
    ...theme.shadows.md,
  },
  content: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: theme.spacing.sm,
  },
  text: {
    fontSize: theme.typography.sizes.xs,
    color: theme.colors.warning,
    fontWeight: '600',
    textAlign: 'center',
  },
});
