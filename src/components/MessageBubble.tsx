import React from 'react';
import { View, StyleSheet, Text } from 'react-native';
import { Message } from '../types/chat';

interface MessageBubbleProps {
  message: Message;
  isCurrentUser: boolean;
}

export const MessageBubble: React.FC<MessageBubbleProps> = ({
  message,
  isCurrentUser,
}) => {
  const formattedTime = (() => {
    try {
      const date = new Date(message.timestamp);
      return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    } catch {
      return '';
    }
  })();

  return (
    <View
      style={[
        styles.container,
        isCurrentUser ? styles.currentUserContainer : styles.otherUserContainer,
      ]}
    >
      {!isCurrentUser && (
        <View
          style={[
            styles.avatarCircle,
            { backgroundColor: message.user.avatarColor },
          ]}
        >
          <Text style={styles.avatarEmoji}>{message.user.avatarEmoji}</Text>
        </View>
      )}

      <View style={styles.bubbleWrapper}>
        {!isCurrentUser && (
          <Text style={styles.usernameText}>{message.user.username}</Text>
        )}

        <View
          style={[
            styles.bubble,
            isCurrentUser ? styles.currentUserBubble : styles.otherUserBubble,
          ]}
        >
          <Text
            style={[
              styles.messageText,
              isCurrentUser ? styles.currentUserText : styles.otherUserText,
            ]}
          >
            {message.text}
          </Text>

          <View style={styles.metaRow}>
            <Text
              style={[
                styles.timeText,
                isCurrentUser ? styles.currentUserTime : styles.otherUserTime,
              ]}
            >
              {formattedTime}
            </Text>
            {isCurrentUser && (
              <Text style={styles.checkIcon}>✓</Text>
            )}
          </View>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    marginVertical: 4,
    paddingHorizontal: 12,
    alignItems: 'flex-end',
    maxWidth: '85%',
  },
  currentUserContainer: {
    alignSelf: 'flex-end',
  },
  otherUserContainer: {
    alignSelf: 'flex-start',
  },
  avatarCircle: {
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 8,
    marginBottom: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 1,
    elevation: 1,
  },
  avatarEmoji: {
    fontSize: 16,
  },
  bubbleWrapper: {
    flexDirection: 'column',
    maxWidth: '100%',
  },
  usernameText: {
    fontSize: 11,
    fontWeight: '600',
    color: '#64748B',
    marginLeft: 4,
    marginBottom: 2,
  },
  bubble: {
    borderRadius: 16,
    paddingHorizontal: 14,
    paddingVertical: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 1,
    elevation: 1,
  },
  currentUserBubble: {
    backgroundColor: '#6366F1',
    borderBottomRightRadius: 2,
  },
  otherUserBubble: {
    backgroundColor: '#1E293B',
    borderBottomLeftRadius: 2,
    borderWidth: 1,
    borderColor: '#334155',
  },
  messageText: {
    fontSize: 15,
    lineHeight: 20,
  },
  currentUserText: {
    color: '#FFFFFF',
  },
  otherUserText: {
    color: '#F1F5F9',
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
    marginTop: 4,
    alignSelf: 'flex-end',
    gap: 4,
  },
  timeText: {
    fontSize: 9,
  },
  currentUserTime: {
    color: '#C7D2FE',
  },
  otherUserTime: {
    color: '#94A3B8',
  },
  checkIcon: {
    fontSize: 10,
    color: '#C7D2FE',
    marginLeft: 2,
  },
});
