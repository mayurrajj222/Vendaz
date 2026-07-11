import { useEffect, useState, useRef, useCallback } from 'react';
import { Socket } from 'socket.io-client';
import { Message, User, TypingState } from '../types/chat';
import { initSocket, disconnectSocket } from '../services/socket';
import { fetchChatHistory, postMessage } from '../services/api';

export const useChat = (currentUser: User | null, backendHost: string) => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [onlineUsers, setOnlineUsers] = useState<User[]>([]);
  const [typingUsers, setTypingUsers] = useState<string[]>([]);
  const [isConnected, setIsConnected] = useState(false);
  const [isConnecting, setIsConnecting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const socketRef = useRef<Socket | null>(null);
  const typingTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  const connect = useCallback(() => {
    if (!currentUser) return;

    setIsConnecting(true);
    setError(null);

    const socket = initSocket();
    socketRef.current = socket;

    socket.connect();

    socket.on('connect', () => {
      setIsConnected(true);
      setIsConnecting(false);
      setError(null);
      socket.emit('user:join', currentUser);
    });

    socket.on('connect_error', (err) => {
      setIsConnected(false);
      setIsConnecting(false);
      setError(`Connection error: ${err.message}`);
    });

    socket.on('disconnect', () => {
      setIsConnected(false);
      setIsConnecting(false);
    });

    socket.on('message:receive', (message: Message) => {
      setMessages((prev) => {
        if (prev.some((m) => m.id === message.id)) {
          return prev;
        }
        return [...prev, message];
      });
    });

    socket.on('users:update', (users: User[]) => {
      setOnlineUsers(users);
    });

    socket.on('typing:update', (data: TypingState) => {
      const { username, isTyping } = data;
      if (username === currentUser.username) return;

      setTypingUsers((prev) => {
        if (isTyping) {
          if (prev.includes(username)) return prev;
          return [...prev, username];
        } else {
          return prev.filter((name) => name !== username);
        }
      });
    });

    socket.on('error', (errMsg: string) => {
      setError(errMsg);
    });
  }, [currentUser, backendHost]);

  const loadHistory = useCallback(async () => {
    try {
      setError(null);
      const history = await fetchChatHistory();
      setMessages(history);
    } catch (err) {
      console.warn('[useChat] Message history fetch failed. Server might be offline.');
      setError('Could not fetch message history. Attempting websocket connect...');
    }
  }, [backendHost]);

  useEffect(() => {
    if (!currentUser) return;

    loadHistory().then(() => {
      connect();
    });

    return () => {
      if (socketRef.current) {
        socketRef.current.emit('typing:stop', currentUser.username);
      }
      disconnectSocket();
      socketRef.current = null;
      if (typingTimeoutRef.current) {
        clearTimeout(typingTimeoutRef.current);
      }
    };
  }, [currentUser, connect, loadHistory]);

  const sendMessage = useCallback((text: string) => {
    if (!currentUser || !text.trim()) return;

    if (!socketRef.current || !isConnected) {
      // Offline fallback: try REST API posting if socket connection is temporarily lost
      postMessage(text, currentUser).catch((err) => {
        console.error('[useChat] REST message delivery failed:', err);
        setError('Connection is offline. Message delivery failed.');
      });
      return;
    }

    socketRef.current.emit('message:send', { text, user: currentUser });
    
    if (socketRef.current) {
      socketRef.current.emit('typing:stop', currentUser.username);
    }
    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current);
    }
  }, [isConnected, currentUser]);

  const handleTypingActivity = useCallback(() => {
    if (!socketRef.current || !isConnected || !currentUser) return;

    socketRef.current.emit('typing:start', currentUser.username);

    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current);
    }

    typingTimeoutRef.current = setTimeout(() => {
      if (socketRef.current && isConnected && currentUser) {
        socketRef.current.emit('typing:stop', currentUser.username);
      }
    }, 2000);
  }, [isConnected, currentUser]);

  return {
    messages,
    onlineUsers,
    typingUsers,
    isConnected,
    isConnecting,
    error,
    sendMessage,
    handleTypingActivity,
    reconnect: connect,
  };
};
