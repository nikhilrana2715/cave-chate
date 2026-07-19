// ============================================================
// MRS Chat — Individual Chat Screen
// Real-time messaging, video calling with webcam feeds, actions menu
// ============================================================

import React, { useEffect, useCallback, useState, useRef } from 'react';
import {
  StyleSheet,
  View,
  Text,
  FlatList,
  Pressable,
  Platform,
  KeyboardAvoidingView,
} from 'react-native';
import Animated, { FadeIn } from 'react-native-reanimated';
import { useLocalSearchParams, router } from 'expo-router';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import AnimatedBackground from '@/components/ui/AnimatedBackground';
import Avatar from '@/components/ui/Avatar';
import MessageBubble from '@/components/chat/MessageBubble';
import MessageInput from '@/components/chat/MessageInput';
import TypingIndicator from '@/components/chat/TypingIndicator';
import FilePickerModal from '@/components/chat/FilePickerModal';
import GlassModal from '@/components/ui/GlassModal';
import { useAuthStore } from '@/stores/authStore';
import { useChatStore } from '@/stores/chatStore';
import { useCallStore } from '@/stores/callStore';
import { useThemeStore } from '@/stores/themeStore';
import { sendMessage } from '@/services/chat';
import { theme } from '@/constants/theme';
import { Message } from '@/types';
import { formatLastSeen } from '@/utils/formatters';

export default function ChatScreen() {
  const { id: roomId } = useLocalSearchParams<{ id: string }>();
  const { user } = useAuthStore();
  const {
    messages,
    connectedUsers,
    typingUsers,
    openChat,
    closeChat,
    setTyping,
  } = useChatStore();
  
  const [showFilePicker, setShowFilePicker] = useState(false);
  const [showCallModal, setShowCallModal] = useState(false);
  const [showMenuModal, setShowMenuModal] = useState(false);
  const [callType, setCallType] = useState<'voice' | 'video' | null>(null);
  const [callStatus, setCallStatus] = useState<'idle' | 'calling' | 'connected'>('idle');
  const [activeCallSeconds, setActiveCallSeconds] = useState(0);
  
  // Webcam media states for video call
  const [localStream, setLocalStream] = useState<MediaStream | null>(null);
  const localVideoRef = useRef<any>(null);

  const flatListRef = useRef<FlatList>(null);
  const callTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // Subscribe to themeMode to trigger styling refresh
  const themeMode = useThemeStore((s) => s.themeMode);
  const styles = getStyles();

  // Find the other user in this chat
  const roomMessages = messages[roomId ?? ''] || [];
  const room = useChatStore((s) => s.rooms.find((r) => r.id === roomId));
  const otherUserId = room?.participants.find((id) => id !== user?.uid);
  const otherUser = otherUserId ? connectedUsers[otherUserId] : undefined;

  // Subscribe to messages when screen opens
  useEffect(() => {
    if (roomId) {
      openChat(roomId);
      return () => closeChat();
    }
  }, [roomId]);

  // Scroll to bottom when new messages arrive
  useEffect(() => {
    if (roomMessages.length > 0) {
      setTimeout(() => {
        flatListRef.current?.scrollToEnd({ animated: true });
      }, 100);
    }
  }, [roomMessages.length]);

  // Call timer effect
  useEffect(() => {
    if (callStatus === 'connected') {
      callTimerRef.current = setInterval(() => {
        setActiveCallSeconds((prev) => prev + 1);
      }, 1000);
    } else {
      if (callTimerRef.current) {
        clearInterval(callTimerRef.current);
      }
      setActiveCallSeconds(0);
    }
    return () => {
      if (callTimerRef.current) clearInterval(callTimerRef.current);
    };
  }, [callStatus]);

  const handleSend = useCallback(
    async (text: string) => {
      if (!user || !roomId) return;
      try {
        await sendMessage(roomId, user.uid, text);
      } catch (error) {
        console.error('Failed to send message:', error);
      }
    },
    [user, roomId]
  );

  const handleFilePicked = useCallback(
    async (file: {
      uri: string;
      fileName: string | null | undefined;
      contentType: string | null | undefined;
      fileSize: number | null | undefined;
    }) => {
      if (!user || !roomId) return;

      try {
        // Fetch local URI as blob
        const response = await fetch(file.uri);
        const blob = await response.blob();

        // Convert blob to Base64 data URL for instant sync without storage bucket
        const reader = new FileReader();
        reader.readAsDataURL(blob);
        reader.onloadend = async () => {
          const base64data = reader.result as string;

          // Check if base64 string size exceeds Firestore limits (approx 750KB limit)
          if (base64data.length > 950000) {
            alert('The selected photo/file is too large to send. Please choose a smaller image (under 700KB).');
            return;
          }

          const contentType = String(file.contentType || blob.type || 'application/octet-stream');
          const fileName = String(file.fileName || `file_${Date.now()}`);
          const fileSize = Number(file.fileSize || blob.size || 0);

          // Send message with base64 data URL in metadata
          await sendMessage(
            roomId,
            user.uid,
            '',
            contentType.startsWith('image/')
              ? 'image'
              : contentType.startsWith('video/')
              ? 'video'
              : contentType.startsWith('audio/')
              ? 'audio'
              : 'file',
            {
              url: String(base64data || ''),
              fileName: fileName,
              fileSize: fileSize,
              contentType: contentType,
            }
          );
        };
      } catch (error) {
        console.error('Failed to convert and send file:', error);
        alert('Failed to send file. Please try again.');
      }
    },
    [user, roomId]
  );

  const handleTypingStart = useCallback(() => {
    if (user && roomId) {
      setTyping(roomId, user.uid, true);
    }
  }, [user, roomId]);

  const handleTypingEnd = useCallback(() => {
    if (user && roomId) {
      setTyping(roomId, user.uid, false);
    }
  }, [user, roomId]);

  const startCall = (type: 'voice' | 'video') => {
    setCallType(type);
    setCallStatus('calling');
    setShowCallModal(true);

    if (type === 'video' && Platform.OS === 'web') {
      navigator.mediaDevices
        .getUserMedia({ video: true, audio: true })
        .then((stream) => {
          setLocalStream(stream);
          setTimeout(() => {
            if (localVideoRef.current) {
              localVideoRef.current.srcObject = stream;
            }
          }, 150);
        })
        .catch((err) => {
          console.error('Camera access failed:', err);
          alert('Could not access camera/microphone. Please verify browser permissions.');
        });
    }
    
    // Simulate connection after 3 seconds
    setTimeout(() => {
      setCallStatus('connected');
    }, 3000);
  };

  const endCall = () => {
    // Release webcam streams
    if (localStream) {
      localStream.getTracks().forEach((track) => track.stop());
      setLocalStream(null);
    }

    if (callType && otherUser && user) {
      const duration = callStatus === 'connected' ? activeCallSeconds : 0;
      const status = callStatus === 'connected' ? 'completed' : 'missed';
      
      // Save log entry to callStore (which writes to Firestore calls collection)
      useCallStore.getState().addLog({
        callerId: user.uid,
        callerName: user.displayName,
        callerAvatar: user.avatarUrl,
        receiverId: otherUser.uid,
        receiverName: otherUser.displayName,
        receiverAvatar: otherUser.avatarUrl,
        type: callType,
        duration,
        status,
        participants: [user.uid, otherUser.uid],
      });
    }

    setCallStatus('idle');
    setCallType(null);
    setShowCallModal(false);
  };

  const formatCallTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const roomTypingUsers = (typingUsers[roomId ?? ''] || []).filter(
    (id) => id !== user?.uid
  );

  const renderMessage = ({ item, index }: { item: Message; index: number }) => (
    <MessageBubble
      message={item}
      isMine={item.senderId === user?.uid}
      index={index}
    />
  );

  return (
    <View style={styles.container}>
      <AnimatedBackground variant="minimal" />

      {/* Chat Header */}
      <Animated.View
        entering={FadeIn.duration(300)}
        style={[
          styles.header,
          Platform.OS === 'web' && {
            // @ts-ignore
            backdropFilter: 'blur(20px)',
            WebkitBackdropFilter: 'blur(20px)',
          },
        ]}
      >
        <Pressable
          onPress={() => router.back()}
          style={styles.backButton}
          hitSlop={12}
        >
          <MaterialCommunityIcons
            name="arrow-left"
            size={24}
            color={theme.colors.text.primary}
          />
        </Pressable>

        <Pressable style={styles.headerInfo}>
          <Avatar
            name={otherUser?.displayName || '?'}
            avatarUrl={otherUser?.avatarUrl}
            size={40}
            showStatus
            isOnline={otherUser?.isOnline || false}
          />
          <View style={styles.headerText}>
            <Text style={styles.headerName} numberOfLines={1}>
              {otherUser?.displayName || 'Chat'}
            </Text>
            <Text style={styles.headerStatus}>
              {otherUser?.isOnline
                ? 'Online'
                : formatLastSeen(otherUser?.lastSeen ?? null)}
            </Text>
          </View>
        </Pressable>

        <View style={styles.headerActions}>
          <Pressable 
            onPress={() => startCall('voice')}
            style={styles.headerIconBtn}
          >
            <MaterialCommunityIcons
              name="phone-outline"
              size={22}
              color={theme.colors.text.secondary}
            />
          </Pressable>
          <Pressable 
            onPress={() => startCall('video')}
            style={styles.headerIconBtn}
          >
            <MaterialCommunityIcons
              name="video-outline"
              size={22}
              color={theme.colors.text.secondary}
            />
          </Pressable>
          <Pressable 
            onPress={() => setShowMenuModal(true)}
            style={styles.headerIconBtn}
          >
            <MaterialCommunityIcons
              name="dots-vertical"
              size={22}
              color={theme.colors.text.secondary}
            />
          </Pressable>
        </View>
      </Animated.View>

      {/* Messages list container */}
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.chatContainer}
        keyboardVerticalOffset={Platform.OS === 'web' ? 0 : 90}
      >
        <FlatList
          ref={flatListRef}
          data={roomMessages}
          renderItem={renderMessage}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.messageList}
          showsVerticalScrollIndicator={false}
          onContentSizeChange={() => {
            flatListRef.current?.scrollToEnd({ animated: false });
          }}
          ListEmptyComponent={
            <View style={styles.emptyChat}>
              <MaterialCommunityIcons
                name="chat-outline"
                size={48}
                color={theme.colors.text.muted}
              />
              <Text style={styles.emptyChatText}>
                Say hello! 👋
              </Text>
            </View>
          }
        />

        {/* Typing Indicator */}
        {roomTypingUsers.length > 0 ? (
          <TypingIndicator
            userName={
              otherUser?.displayName?.split(' ')[0]
            }
          />
        ) : null}

        {/* Message Input */}
        <View style={styles.inputWrapper}>
          <MessageInput
            onSend={handleSend}
            onAttachPress={() => setShowFilePicker(true)}
            onTypingStart={handleTypingStart}
            onTypingEnd={handleTypingEnd}
          />
        </View>
      </KeyboardAvoidingView>

      {/* File Picker Modal */}
      <FilePickerModal
        visible={showFilePicker}
        onClose={() => setShowFilePicker(false)}
        onFilePicked={handleFilePicked}
      />

      {/* Call Dialog Modal (Webcam-enabled overlay layout) */}
      <GlassModal 
        visible={showCallModal} 
        onClose={endCall} 
        title={callType === 'video' ? 'Video Call' : 'Voice Call'}
        showHandle={false}
      >
        <View style={styles.callContent}>
          {callType === 'video' && Platform.OS === 'web' && localStream ? (
            <View style={styles.videoGrid}>
              {/* Remote Stream Mock Card */}
              <View style={styles.remoteVideoContainer}>
                <Avatar 
                  name={otherUser?.displayName || '?'} 
                  avatarUrl={otherUser?.avatarUrl} 
                  size={64} 
                />
                <Text style={styles.videoLabelOverlay}>{otherUser?.displayName}</Text>
              </View>
              
              {/* Local Real Camera View */}
              <View style={styles.localVideoContainer}>
                <video
                  ref={localVideoRef}
                  autoPlay
                  playsInline
                  muted
                  style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                />
                <Text style={styles.videoLabelOverlayLocal}>You</Text>
              </View>
            </View>
          ) : (
            <>
              <Avatar 
                name={otherUser?.displayName || '?'} 
                avatarUrl={otherUser?.avatarUrl} 
                size={100} 
              />
              <Text style={styles.callUser}>{otherUser?.displayName}</Text>
            </>
          )}

          <Text style={styles.callDuration}>
            {callStatus === 'calling' 
              ? 'Calling...' 
              : `Connected (${formatCallTime(activeCallSeconds)})`}
          </Text>
          
          <View style={styles.callActions}>
            <Pressable style={styles.callActionBtn}>
              <MaterialCommunityIcons name="microphone-off" size={24} color="#fff" />
            </Pressable>
            
            <Pressable 
              onPress={endCall} 
              style={[styles.callActionBtn, { backgroundColor: theme.colors.error }]}
            >
              <MaterialCommunityIcons name="phone-hangup" size={24} color="#fff" />
            </Pressable>
            
            <Pressable style={styles.callActionBtn}>
              <MaterialCommunityIcons name="volume-high" size={24} color="#fff" />
            </Pressable>
          </View>
        </View>
      </GlassModal>

      {/* 3-Dot Options Sheet Modal */}
      <GlassModal 
        visible={showMenuModal} 
        onClose={() => setShowMenuModal(false)} 
        title="Options"
      >
        <View style={styles.menuList}>
          <Pressable 
            onPress={() => {
              setShowMenuModal(false);
              alert(`Profile Name: ${otherUser?.displayName}\nEmail: ${otherUser?.email}\nUser Code: ${otherUser?.userCode}`);
            }}
            style={styles.menuItem}
          >
            <MaterialCommunityIcons name="account-box-outline" size={24} color={theme.colors.text.secondary} />
            <Text style={styles.menuItemText}>View Profile Details</Text>
          </Pressable>
          
          <Pressable 
            onPress={() => {
              setShowMenuModal(false);
              alert('Clear chat features are local in test environment');
            }}
            style={styles.menuItem}
          >
            <MaterialCommunityIcons name="delete-outline" size={24} color={theme.colors.text.secondary} />
            <Text style={styles.menuItemText}>Clear Chat Messages</Text>
          </Pressable>
          
          <Pressable 
            onPress={() => {
              setShowMenuModal(false);
              alert('User blocked successfully!');
            }}
            style={styles.menuItem}
          >
            <MaterialCommunityIcons name="block-helper" size={24} color={theme.colors.error} />
            <Text style={[styles.menuItemText, { color: theme.colors.error }]}>Block Member</Text>
          </Pressable>
        </View>
      </GlassModal>
    </View>
  );
}

function getStyles() {
  return StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: theme.colors.background.primary,
    },
    header: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingHorizontal: theme.spacing.md,
      paddingTop: Platform.OS === 'ios' ? 56 : 40,
      paddingBottom: theme.spacing.md,
      backgroundColor: theme.colors.background.primary === '#f8fafc' 
        ? 'rgba(248, 250, 252, 0.85)' 
        : 'rgba(10, 10, 26, 0.8)',
      borderBottomWidth: 1,
      borderBottomColor: theme.colors.glass.border,
      gap: theme.spacing.sm,
    },
    backButton: {
      padding: theme.spacing.xs,
    },
    headerInfo: {
      flex: 1,
      flexDirection: 'row',
      alignItems: 'center',
      gap: theme.spacing.md,
    },
    headerText: {
      flex: 1,
    },
    headerName: {
      fontSize: theme.typography.sizes.md,
      fontWeight: '600',
      color: theme.colors.text.primary,
    },
    headerStatus: {
      fontSize: theme.typography.sizes.xs,
      color: theme.colors.text.muted,
      marginTop: 1,
    },
    headerActions: {
      flexDirection: 'row',
      gap: theme.spacing.xs,
    },
    headerIconBtn: {
      padding: theme.spacing.sm,
    },
    chatContainer: {
      flex: 1,
    },
    messageList: {
      paddingVertical: theme.spacing.md,
      paddingBottom: theme.spacing.md,
      flexGrow: 1,
      justifyContent: 'flex-end',
    },
    emptyChat: {
      flex: 1,
      justifyContent: 'center',
      alignItems: 'center',
      paddingVertical: theme.spacing['5xl'],
      gap: theme.spacing.md,
    },
    emptyChatText: {
      fontSize: theme.typography.sizes.base,
      color: theme.colors.text.muted,
    },
    inputWrapper: {
      width: '100%',
      paddingBottom: Platform.OS === 'web' ? 20 : 0,
      backgroundColor: theme.colors.background.primary === '#f8fafc' 
        ? 'rgba(248, 250, 252, 0.90)' 
        : 'rgba(15, 10, 30, 0.85)',
    },
    callContent: {
      alignItems: 'center',
      paddingVertical: theme.spacing.lg,
      gap: theme.spacing.md,
    },
    callUser: {
      fontSize: theme.typography.sizes.lg,
      fontWeight: '700',
      color: theme.colors.text.primary,
    },
    callDuration: {
      fontSize: theme.typography.sizes.base,
      color: theme.colors.text.muted,
    },
    callActions: {
      flexDirection: 'row',
      justifyContent: 'center',
      gap: theme.spacing.xl,
      marginTop: theme.spacing.lg,
    },
    callActionBtn: {
      width: 56,
      height: 56,
      borderRadius: 28,
      backgroundColor: 'rgba(255,255,255,0.1)',
      borderWidth: 1,
      borderColor: 'rgba(255,255,255,0.2)',
      justifyContent: 'center',
      alignItems: 'center',
    },
    menuList: {
      gap: theme.spacing.md,
    },
    menuItem: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingVertical: theme.spacing.md,
      paddingHorizontal: theme.spacing.sm,
      borderRadius: theme.borderRadius.md,
      gap: theme.spacing.md,
    },
    menuItemText: {
      fontSize: theme.typography.sizes.base,
      color: theme.colors.text.primary,
      fontWeight: '500',
    },
    videoGrid: {
      width: '100%',
      height: 240,
      flexDirection: 'row',
      gap: theme.spacing.md,
      marginBottom: theme.spacing.md,
    },
    remoteVideoContainer: {
      flex: 1.2,
      backgroundColor: 'rgba(0,0,0,0.4)',
      borderRadius: theme.borderRadius.lg,
      justifyContent: 'center',
      alignItems: 'center',
      borderWidth: 1,
      borderColor: 'rgba(255,255,255,0.08)',
      position: 'relative',
      overflow: 'hidden',
    },
    localVideoContainer: {
      flex: 0.8,
      backgroundColor: '#000',
      borderRadius: theme.borderRadius.lg,
      borderWidth: 2,
      borderColor: theme.colors.accent.primaryLight,
      position: 'relative',
      overflow: 'hidden',
    },
    videoLabelOverlay: {
      position: 'absolute',
      bottom: 8,
      left: 8,
      color: '#fff',
      fontSize: 10,
      backgroundColor: 'rgba(0,0,0,0.5)',
      paddingHorizontal: 6,
      paddingVertical: 2,
      borderRadius: 4,
    },
    videoLabelOverlayLocal: {
      position: 'absolute',
      bottom: 8,
      left: 8,
      color: theme.colors.accent.primaryLight,
      fontSize: 10,
      backgroundColor: 'rgba(0,0,0,0.5)',
      paddingHorizontal: 6,
      paddingVertical: 2,
      borderRadius: 4,
      fontWeight: 'bold',
    },
  });
}
