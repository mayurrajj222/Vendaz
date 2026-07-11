export interface User {
  username: string;
  avatarColor: string;
  avatarEmoji: string;
}

export interface Message {
  id: string;
  text: string;
  timestamp: string;
  user: User;
}

export interface TypingState {
  username: string;
  isTyping: boolean;
}
