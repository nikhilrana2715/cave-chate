// ============================================================
// MRS Chat — AnimatedBackground Component
// Floating gradient orbs behind frosted glass panels
// ============================================================

import React, { useEffect } from 'react';
import { StyleSheet, View, Dimensions, Platform } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withRepeat,
  withTiming,
  withSequence,
  withDelay,
  Easing,
} from 'react-native-reanimated';
import { LinearGradient } from 'expo-linear-gradient';
import { theme } from '@/constants/theme';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

interface OrbProps {
  size: number;
  color: string;
  initialX: number;
  initialY: number;
  duration: number;
  delay: number;
}

function FloatingOrb({ size, color, initialX, initialY, duration, delay }: OrbProps) {
  const translateX = useSharedValue(0);
  const translateY = useSharedValue(0);
  const scale = useSharedValue(1);
  const opacity = useSharedValue(0.6);

  useEffect(() => {
    translateX.value = withDelay(
      delay,
      withRepeat(
        withSequence(
          withTiming(50, { duration, easing: Easing.inOut(Easing.sin) }),
          withTiming(-30, { duration: duration * 1.2, easing: Easing.inOut(Easing.sin) }),
          withTiming(20, { duration: duration * 0.8, easing: Easing.inOut(Easing.sin) }),
          withTiming(0, { duration, easing: Easing.inOut(Easing.sin) })
        ),
        -1,
        false
      )
    );

    translateY.value = withDelay(
      delay,
      withRepeat(
        withSequence(
          withTiming(-40, { duration: duration * 1.1, easing: Easing.inOut(Easing.sin) }),
          withTiming(30, { duration, easing: Easing.inOut(Easing.sin) }),
          withTiming(-15, { duration: duration * 0.9, easing: Easing.inOut(Easing.sin) }),
          withTiming(0, { duration: duration * 1.3, easing: Easing.inOut(Easing.sin) })
        ),
        -1,
        false
      )
    );

    scale.value = withDelay(
      delay,
      withRepeat(
        withSequence(
          withTiming(1.15, { duration: duration * 1.5, easing: Easing.inOut(Easing.sin) }),
          withTiming(0.9, { duration: duration * 1.5, easing: Easing.inOut(Easing.sin) })
        ),
        -1,
        true
      )
    );

    opacity.value = withDelay(
      delay,
      withRepeat(
        withSequence(
          withTiming(0.8, { duration: duration * 2, easing: Easing.inOut(Easing.sin) }),
          withTiming(0.4, { duration: duration * 2, easing: Easing.inOut(Easing.sin) })
        ),
        -1,
        true
      )
    );
  }, []);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [
      { translateX: translateX.value },
      { translateY: translateY.value },
      { scale: scale.value },
    ],
    opacity: opacity.value,
  }));

  return (
    <Animated.View
      style={[
        {
          position: 'absolute',
          left: initialX,
          top: initialY,
          width: size,
          height: size,
          borderRadius: size / 2,
        },
        animatedStyle,
      ]}
    >
      <View
        style={{
          width: size,
          height: size,
          borderRadius: size / 2,
          backgroundColor: color,
          ...(Platform.OS === 'web'
            ? { filter: `blur(${size * 0.4}px)` }
            : {}),
        }}
      />
    </Animated.View>
  );
}

interface AnimatedBackgroundProps {
  variant?: 'default' | 'auth' | 'minimal';
}

export default function AnimatedBackground({ variant = 'default' }: AnimatedBackgroundProps) {
  const orbs: OrbProps[] =
    variant === 'auth'
      ? [
          { size: 280, color: theme.colors.orbs.purple, initialX: -60, initialY: SCREEN_HEIGHT * 0.15, duration: 6000, delay: 0 },
          { size: 220, color: theme.colors.orbs.cyan, initialX: SCREEN_WIDTH * 0.5, initialY: SCREEN_HEIGHT * 0.4, duration: 7500, delay: 1000 },
          { size: 200, color: theme.colors.orbs.pink, initialX: SCREEN_WIDTH * 0.2, initialY: SCREEN_HEIGHT * 0.7, duration: 8000, delay: 2000 },
          { size: 160, color: theme.colors.orbs.teal, initialX: SCREEN_WIDTH * 0.7, initialY: SCREEN_HEIGHT * 0.1, duration: 9000, delay: 500 },
        ]
      : variant === 'minimal'
      ? [
          { size: 200, color: theme.colors.orbs.purple, initialX: -40, initialY: SCREEN_HEIGHT * 0.3, duration: 8000, delay: 0 },
          { size: 160, color: theme.colors.orbs.cyan, initialX: SCREEN_WIDTH * 0.6, initialY: SCREEN_HEIGHT * 0.6, duration: 9000, delay: 1500 },
        ]
      : [
          { size: 250, color: theme.colors.orbs.purple, initialX: -50, initialY: SCREEN_HEIGHT * 0.2, duration: 7000, delay: 0 },
          { size: 200, color: theme.colors.orbs.cyan, initialX: SCREEN_WIDTH * 0.55, initialY: SCREEN_HEIGHT * 0.5, duration: 8000, delay: 800 },
          { size: 180, color: theme.colors.orbs.pink, initialX: SCREEN_WIDTH * 0.3, initialY: SCREEN_HEIGHT * 0.75, duration: 9000, delay: 1600 },
        ];

  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      <LinearGradient
        colors={theme.colors.background.gradient as any}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={StyleSheet.absoluteFill}
      />
      {orbs.map((orb, index) => (
        <FloatingOrb key={index} {...orb} />
      ))}
    </View>
  );
}
