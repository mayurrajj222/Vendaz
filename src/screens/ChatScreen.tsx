import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  FlatList,
  KeyboardAvoidingView,
  Platform,
  SafeAreaView,
  ActivityIndicator,
} from 'react-native';
import { User } from '../types/chat';
import { useChat } from '../hooks/useChat';
import { MessageBubble } from '../components/MessageBubble';
import { TypingIndicator } from '../components/TypingIndicator';
import { OnlineUsersModal } from '../components/OnlineUsersModal';

interface ChatScreenProps {
  currentUser: User;
  backendHost: string;
  onLogout: () => void;
}

export const ChatScreen: React.FC<ChatScreenProps> = ({
  currentUser,
  backendHost,
  onLogout,
}) => {
  const [inputText, setInputText] = useState('');
  const [usersModalVisible, setUsersModalVisible] = useState(false);
  const flatListRef = useRef<FlatList | null>(null);

  const {
    messages,
    onlineUsers,
    typingUsers,
    isConnected,
    isConnecting,
    error,
    sendMessage,
    handleTypingActivity,
    reconnect,
  } = useChat(currentUser, backendHost);

  // Automatically scroll to the bottom when messages or typing indicators update
  useEffect(() => {
    if (messages.length > 0) {
      setTimeout(() => {
        flatListRef.current?.scrollToEnd({ animated: true });
      }, 100);
    }
  }, [messages.length, typingUsers.length]);

  const handleSend = () => {
    if (!inputText.trim()) return;
    sendMessage(inputText.trim());
    setInputText('');
  };

  const formatDateLabel = (isoString: string) => {
    try {
      const date = new Date(isoString);
      const today = new Date();
      const yesterday = new Date(today);
      yesterday.setDate(yesterday.getDate() - 1);

      if (date.toDateString() === today.toDateString()) {
        return 'Today';
      } else if (date.toDateString() === yesterday.toDateString()) {
        return 'Yesterday';
      } else {
        return date.toLocaleDateString([], {
          weekday: 'long',
          month: 'short',
          day: 'numeric',
        });
      }
    } catch {
      return '';
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* Custom Header Bar */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.logoutBtn} onPress={onLogout} activeOpacity={0.7}>
          <Text style={styles.logoutText}>Leave</Text>
        </TouchableOpacity>

        <View style={styles.roomInfo}>
          <Text style={styles.roomName}>General Room</Text>
          <View style={styles.statusPill}>
            <View
              style={[
                styles.statusDot,
                isConnected ? styles.dotGreen : isConnecting ? styles.dotYellow : styles.dotRed,
              ]}
            />
            <Text style={styles.statusText}>
              {isConnected ? 'Connected' : isConnecting ? 'Connecting...' : 'Offline'}
            </Text>
          </View>
        </View>

        <TouchableOpacity
          style={styles.usersBadge}
          onPress={() => setUsersModalVisible(true)}
          activeOpacity={0.7}
        >
          <Text style={styles.usersBadgeText}>👥 {onlineUsers.length}</Text>
        </TouchableOpacity>
      </View>

      {/* Network / Error Status Banner */}
      {error && !isConnected ? (
        <View style={styles.errorBanner}>
          <Text style={styles.errorBannerText}>{error}</Text>
          {!isConnecting && (
            <TouchableOpacity onPress={reconnect} style={styles.retryBtn}>
              <Text style={styles.retryBtnText}>Retry</Text>
            </TouchableOpacity>
          )}
        </View>
      ) : null}

      {/* Main Conversation Thread */}
      <FlatList
        ref={flatListRef}
        data={messages}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.messageList}
        onContentSizeChange={() => flatListRef.current?.scrollToEnd({ animated: true })}
        onLayout={() => flatListRef.current?.scrollToEnd({ animated: true })}
        ListEmptyComponent={
          isConnecting && messages.length === 0 ? (
            <View style={styles.loadingContainer}>
              <ActivityIndicator size="large" color="#6366F1" />
              <Text style={styles.loadingText}>Connecting to chat...</Text>
            </View>
          ) : (
            <View style={styles.emptyContainer}>
              <Text style={styles.emptyEmoji}>💬</Text>
              <Text style={styles.emptyTitle}>Welcome to the Room</Text>
              <Text style={styles.emptySubtitle}>
                No previous messages. Be the first to start the conversation!
              </Text>
            </View>
          )
        }
        renderItem={({ item, index }) => {
          const isCurrentUser = item.user.username === currentUser.username;

          // Check if we need to render a date divider before this bubble
          const showDateSeparator =
            index === 0 ||
            (() => {
              const currentDate = new Date(messages[index].timestamp).toDateString();
              const prevDate = new Date(messages[index - 1].timestamp).toDateString();
              return currentDate !== prevDate;
            })();

          return (
            <View>
              {showDateSeparator && (
                <View style={styles.dateSeparator}>
                  <View style={styles.dateLine} />
                  <Text style={styles.dateLabel}>{formatDateLabel(item.timestamp)}</Text>
                  <View style={styles.dateLine} />
                </View>
              )}
              <MessageBubble message={item} isCurrentUser={isCurrentUser} />
            </View>
          );
        }}
      />

      {/* Typing indicators */}
      <TypingIndicator typingUsers={typingUsers} />

      {/* Bottom Message Input Bar */}
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 90 : 0}
      >
        <View style={styles.inputContainer}>
          <TextInput
            style={styles.textInput}
            placeholder={isConnected ? "Type a message..." : "Waiting for connection..."}
            placeholderTextColor="#64748B"
            value={inputText}
            onChangeText={(text) => {
              setInputText(text);
              handleTypingActivity();
            }}
            editable={isConnected}
            multiline
            maxLength={1000}
          />
          <TouchableOpacity
            style={[
              styles.sendButton,
              (!isConnected || !inputText.trim()) && styles.sendButtonDisabled,
            ]}
            onPress={handleSend}
            disabled={!isConnected || !inputText.trim()}
            activeOpacity={0.8}
          >
            <Text style={styles.sendButtonText}>Send</Text>
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>

      {/* Online Users Pop-up */}
      <OnlineUsersModal
        visible={usersModalVisible}
        onClose={() => setUsersModalVisible(false)}
        onlineUsers={onlineUsers}
        currentUser={currentUser}
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0F172A',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderColor: '#1E293B',
    backgroundColor: '#1E293B',
  },
  logoutBtn: {
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 8,
    backgroundColor: '#334155',
  },
  logoutText: {
    color: '#94A3B8',
    fontSize: 12,
    fontWeight: '600',
  },
  roomInfo: {
    alignItems: 'center',
  },
  roomName: {
    fontSize: 16,
    fontWeight: '700',
    color: '#F1F5F9',
  },
  statusPill: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 2,
  },
  statusDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    marginRight: 4,
  },
  dotGreen: {
    backgroundColor: '#10B981',
  },
  dotYellow: {
    backgroundColor: '#F59E0B',
  },
  dotRed: {
    backgroundColor: '#EF4444',
  },
  statusText: {
    fontSize: 10,
    color: '#94A3B8',
    fontWeight: '500',
  },
  usersBadge: {
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 14,
    backgroundColor: '#334155',
  },
  usersBadgeText: {
    color: '#F1F5F9',
    fontSize: 12,
    fontWeight: '600',
  },
  errorBanner: {
    backgroundColor: '#7F1D1D',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  errorBannerText: {
    color: '#FECACA',
    fontSize: 12,
    flex: 1,
  },
  retryBtn: {
    marginLeft: 12,
    paddingVertical: 4,
    paddingHorizontal: 8,
    borderRadius: 4,
    backgroundColor: '#991B1B',
  },
  retryBtnText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '700',
  },
  messageList: {
    flexGrow: 1,
    paddingVertical: 12,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingTop: 80,
  },
  loadingText: {
    marginTop: 12,
    color: '#94A3B8',
    fontSize: 14,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 32,
    paddingTop: 80,
  },
  emptyEmoji: {
    fontSize: 48,
    marginBottom: 16,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#F1F5F9',
    marginBottom: 8,
  },
  emptySubtitle: {
    fontSize: 14,
    color: '#64748B',
    textAlign: 'center',
    lineHeight: 20,
  },
  dateSeparator: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 16,
    paddingHorizontal: 24,
  },
  dateLine: {
    flex: 1,
    height: 1,
    backgroundColor: '#334155',
  },
  dateLabel: {
    fontSize: 11,
    fontWeight: '600',
    color: '#64748B',
    marginHorizontal: 12,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    backgroundColor: '#1E293B',
    borderTopWidth: 1,
    borderColor: '#334155',
  },
  textInput: {
    flex: 1,
    backgroundColor: '#0F172A',
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: Platform.OS === 'ios' ? 10 : 8,
    fontSize: 15,
    color: '#F1F5F9',
    maxHeight: 100,
    marginRight: 10,
    borderWidth: 1,
    borderColor: '#334155',
  },
  sendButton: {
    backgroundColor: '#6366F1',
    borderRadius: 20,
    paddingVertical: 10,
    paddingHorizontal: 18,
    justifyContent: 'center',
    alignItems: 'center',
  },
  sendButtonDisabled: {
    backgroundColor: '#334155',
  },
  sendButtonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '700',
  },
});
