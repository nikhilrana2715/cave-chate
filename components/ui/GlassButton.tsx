// ============================================================
// MRS Chat — GlassButton Component
// Glass-styled button with glow, press animation, and variants
// ============================================================

import React from 'react';
import {
  StyleSheet,
  Text,
  Platform,
  ActivityIndicator,
  ViewStyle,
  StyleProp,
} from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  withSpring,
} from 'react-native-reanimated';
import { Pressable } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { theme } from '@/constants/theme';

interface GlassButtonProps {
  title: string;
  onPress: () => void;
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger';
  size?: 'sm' | 'md' | 'lg';
  icon?: keyof typeof MaterialCommunityIcons.glyphMap;
  iconPosition?: 'left' | 'right';
  loading?: boolean;
  disabled?: boolean;
  fullWidth?: boolean;
  style?: StyleProp<ViewStyle>;
}

export default function GlassButton({
  title,
  onPress,
  variant = 'primary',
  size = 'md',
  icon,
  iconPosition = 'left',
  loading = false,
  disabled = false,
  fullWidth = false,
  style,
}: GlassButtonProps) {
  const scale = useSharedValue(1);
  const glowOpacity = useSharedValue(0);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const glowStyle = useAnimatedStyle(() => ({
    opacity: glowOpacity.value,
  }));

  const handlePressIn = () => {
    scale.value = withSpring(0.96, { damping: 15, stiffness: 400 });
    glowOpacity.value = withTiming(1, { duration: 150 });
  };

  const handlePressOut = () => {
    scale.value = withSpring(1, { damping: 15, stiffness: 400 });
    glowOpacity.value = withTiming(0, { duration: 300 });
  };

  const isDisabled = disabled || loading;
  const sizeConfig = SIZE_MAP[size];
  const variantConfig = VARIANT_MAP[variant];

  const iconSize = size === 'sm' ? 16 : size === 'lg' ? 22 : 18;

  return (
    <Animated.View style={[animatedStyle, fullWidth && styles.fullWidth, style]}>
      <Pressable
        onPress={onPress}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        disabled={isDisabled}
        style={[
          styles.button,
          sizeConfig.container,
          {
            backgroundColor: variantConfig.bg,
            borderColor: variantConfig.border,
            ...(Platform.OS === 'web'
              ? {
                  backdropFilter: 'blur(12px)',
                  WebkitBackdropFilter: 'blur(12px)',
                  cursor: isDisabled ? 'not-allowed' : 'pointer',
                  transition: 'background-color 0.2s ease',
                } as any
              : {}),
          },
          isDisabled && styles.disabled,
          fullWidth && styles.fullWidth,
        ]}
      >
        {/* Glow overlay */}
        <Animated.View
          style={[
            StyleSheet.absoluteFill,
            styles.glowOverlay,
            { backgroundColor: variantConfig.glowBg },
            glowStyle,
          ]}
        />

        {/* Content */}
        {loading ? (
          <ActivityIndicator
            size="small"
            color={variantConfig.text}
          />
        ) : (
          <>
            {icon && iconPosition === 'left' && (
              <MaterialCommunityIcons
                name={icon}
                size={iconSize}
                color={variantConfig.text}
                style={styles.iconLeft}
              />
            )}
            <Text
              style={[
                styles.text,
                sizeConfig.text,
                { color: variantConfig.text },
              ]}
            >
              {title}
            </Text>
            {icon && iconPosition === 'right' && (
              <MaterialCommunityIcons
                name={icon}
                size={iconSize}
                color={variantConfig.text}
                style={styles.iconRight}
              />
            )}
          </>
        )}
      </Pressable>
    </Animated.View>
  );
}

const SIZE_MAP = {
  sm: {
    container: {
      paddingHorizontal: 16,
      paddingVertical: 10,
      borderRadius: theme.borderRadius.md,
    },
    text: {
      fontSize: theme.typography.sizes.sm,
    },
  },
  md: {
    container: {
      paddingHorizontal: 24,
      paddingVertical: 14,
      borderRadius: theme.borderRadius.lg,
    },
    text: {
      fontSize: theme.typography.sizes.base,
    },
  },
  lg: {
    container: {
      paddingHorizontal: 32,
      paddingVertical: 18,
      borderRadius: theme.borderRadius.xl,
    },
    text: {
      fontSize: theme.typography.sizes.md,
    },
  },
};

const VARIANT_MAP = {
  primary: {
    bg: theme.colors.accent.primary,
    border: 'rgba(124, 58, 237, 0.6)',
    text: '#ffffff',
    glowBg: 'rgba(167, 139, 250, 0.25)',
  },
  secondary: {
    bg: theme.colors.glass.backgroundLight,
    border: theme.colors.glass.border,
    text: theme.colors.text.primary,
    glowBg: 'rgba(255, 255, 255, 0.08)',
  },
  ghost: {
    bg: 'transparent',
    border: 'transparent',
    text: theme.colors.accent.primaryLight,
    glowBg: 'rgba(124, 58, 237, 0.08)',
  },
  danger: {
    bg: 'rgba(239, 68, 68, 0.2)',
    border: 'rgba(239, 68, 68, 0.3)',
    text: '#ef4444',
    glowBg: 'rgba(239, 68, 68, 0.15)',
  },
};

const styles = StyleSheet.create({
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    overflow: 'hidden',
    ...theme.shadows.sm,
  },
  fullWidth: {
    width: '100%',
  },
  disabled: {
    opacity: 0.5,
  },
  text: {
    fontWeight: '600',
    letterSpacing: 0.3,
  },
  iconLeft: {
    marginRight: 8,
  },
  iconRight: {
    marginLeft: 8,
  },
  glowOverlay: {
    borderRadius: theme.borderRadius.xl,
  },
});
