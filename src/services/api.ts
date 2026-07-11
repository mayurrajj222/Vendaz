import { Message, User } from '../types/chat';

// Default host mapping.
// 10.0.2.2 points to host machine loopback inside Android Emulator.
// iOS simulator can use 'localhost:3001' or local IP.
export let BACKEND_HOST = '10.0.2.2:3001';

export const setBackendHost = (host: string) => {
  if (host && host.trim()) {
    BACKEND_HOST = host.trim();
  }
};

export const getApiBaseUrl = () => `http://${BACKEND_HOST}/api`;
export const getSocketBaseUrl = () => `http://${BACKEND_HOST}`;

export const fetchChatHistory = async (): Promise<Message[]> => {
  try {
    const response = await fetch(`${getApiBaseUrl()}/messages`, {
      method: 'GET',
      headers: {
        'Accept': 'application/json',
        'Content-Type': 'application/json',
      },
    });

    if (!response.ok) {
      throw new Error(`Server returned error code: ${response.status}`);
    }

    return (await response.json()) as Message[];
  } catch (error) {
    console.error('[API] Failed to retrieve message history:', error);
    throw error;
  }
};

export const postMessage = async (text: string, user: User): Promise<Message> => {
  try {
    const response = await fetch(`${getApiBaseUrl()}/messages`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ text, user }),
    });

    if (!response.ok) {
      throw new Error(`Server rejected message creation: ${response.status}`);
    }

    return (await response.json()) as Message;
  } catch (error) {
    console.error('[API] Rest post API delivery failure:', error);
    throw error;
  }
};

export const fetchOnlineUsers = async (): Promise<User[]> => {
  try {
    const response = await fetch(`${getApiBaseUrl()}/users/online`);
    if (!response.ok) {
      throw new Error(`Server returned error code: ${response.status}`);
    }
    return (await response.json()) as User[];
  } catch (error) {
    console.error('[API] Failed to retrieve online users list:', error);
    throw error;
  }
};
