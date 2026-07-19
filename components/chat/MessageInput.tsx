// ============================================================
// MRS Chat — MessageInput Component
// Glass-styled message input bar with attachment & send controls
// ============================================================

import React, { useState, useRef, useCallback } from 'react';
import {
  StyleSheet,
  View,
  TextInput,
  Pressable,
  Platform,
  Keyboard,
} from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withTiming,
  interpolate,
  FadeIn,
} from 'react-native-reanimated';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { theme } from '@/constants/theme';

interface MessageInputProps {
  onSend: (text: string) => void;
  onAttachPress: () => void;
  onTypingStart?: () => void;
  onTypingEnd?: () => void;
}

export default function MessageInput({
  onSend,
  onAttachPress,
  onTypingStart,
  onTypingEnd,
}: MessageInputProps) {
  const [text, setText] = useState('');
  const inputRef = useRef<TextInput>(null);
  const sendButtonAnim = useSharedValue(0);
  const typingTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const hasText = text.trim().length > 0;

  // Animate send button in/out
  React.useEffect(() => {
    sendButtonAnim.value = withSpring(hasText ? 1 : 0, {
      damping: 15,
      stiffness: 300,
    });
  }, [hasText]);

  const sendButtonStyle = useAnimatedStyle(() => ({
    transform: [
      { scale: interpolate(sendButtonAnim.value, [0, 1], [0.5, 1]) },
    ],
    opacity: sendButtonAnim.value,
  }));

  const handleChangeText = useCallback(
    (newText: string) => {
      setText(newText);

      // Handle typing indicator
      if (newText.length > 0) {
        onTypingStart?.();
        if (typingTimeoutRef.current) {
          clearTimeout(typingTimeoutRef.current);
        }
        typingTimeoutRef.current = setTimeout(() => {
          onTypingEnd?.();
        }, 2000);
      } else {
        onTypingEnd?.();
      }
    },
    [onTypingStart, onTypingEnd]
  );

  const handleSend = useCallback(() => {
    const trimmed = text.trim();
    if (!trimmed) return;

    onSend(trimmed);
    setText('');
    onTypingEnd?.();

    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current);
    }
  }, [text, onSend, onTypingEnd]);

  return (
    <Animated.View
      entering={FadeIn.duration(300)}
      style={[
        styles.container,
        Platform.OS === 'web' && {
          // @ts-ignore
          backdropFilter: 'blur(20px)',
          WebkitBackdropFilter: 'blur(20px)',
        },
      ]}
    >
      {/* Attachment button */}
      <Pressable
        onPress={onAttachPress}
        style={styles.iconButton}
        hitSlop={8}
      >
        <MaterialCommunityIcons
          name="plus-circle-outline"
          size={26}
          color={theme.colors.text.secondary}
        />
      </Pressable>

      {/* Text input */}
      <View style={styles.inputContainer}>
        <TextInput
          ref={inputRef}
          value={text}
          onChangeText={handleChangeText}
          placeholder="Type a message..."
          placeholderTextColor={theme.colors.text.muted}
          selectionColor={theme.colors.accent.primary}
          multiline
          maxLength={4000}
          style={[
            styles.input,
            Platform.OS === 'web' && ({
              outlineStyle: 'none',
            } as any),
          ]}
          onSubmitEditing={Platform.OS === 'web' ? handleSend : undefined}
          blurOnSubmit={Platform.OS === 'web'}
        />
      </View>

      {/* Send button / Mic button */}
      {hasText ? (
        <Animated.View style={sendButtonStyle}>
          <Pressable
            onPress={handleSend}
            style={styles.sendButton}
            hitSlop={8}
          >
            <MaterialCommunityIcons
              name="send"
              size={20}
              color="#ffffff"
            />
          </Pressable>
        </Animated.View>
      ) : (
        <Pressable style={styles.iconButton} hitSlop={8}>
          <MaterialCommunityIcons
            name="camera-outline"
            size={26}
            color={theme.colors.text.secondary}
          />
        </Pressable>
      )}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    paddingHorizontal: theme.spacing.md,
    paddingVertical: theme.spacing.sm,
    backgroundColor: 'rgba(15, 10, 30, 0.85)',
    borderTopWidth: 1,
    borderTopColor: theme.colors.glass.border,
    gap: theme.spacing.sm,
  },
  iconButton: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 20,
  },
  inputContainer: {
    flex: 1,
    backgroundColor: theme.colors.glass.background,
    borderRadius: theme.borderRadius.xl,
    borderWidth: 1,
    borderColor: theme.colors.glass.border,
    paddingHorizontal: theme.spacing.base,
    paddingVertical: Platform.OS === 'ios' ? theme.spacing.md : theme.spacing.sm,
    maxHeight: 120,
    justifyContent: 'center',
  },
  input: {
    fontSize: theme.typography.sizes.base,
    color: theme.colors.text.primary,
    lineHeight: 20,
    maxHeight: 100,
  },
  sendButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: theme.colors.accent.primary,
    justifyContent: 'center',
    alignItems: 'center',
    ...theme.shadows.glow,
  },
});
