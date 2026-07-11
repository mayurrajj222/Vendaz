import AsyncStorage from '@react-native-async-storage/async-storage';
import { User } from '../types/chat';

const USER_KEY = '@chat_app_user_profile';

let memoryUserCache: User | null = null;

export const saveUserSession = async (user: User): Promise<void> => {
  try {
    memoryUserCache = user;
    await AsyncStorage.setItem(USER_KEY, JSON.stringify(user));
  } catch (error) {
    console.warn('[Storage] AsyncStorage failed to write, using in-memory fallback:', error);
  }
};

export const getUserSession = async (): Promise<User | null> => {
  try {
    const data = await AsyncStorage.getItem(USER_KEY);
    if (data) {
      const parsed = JSON.parse(data) as User;
      memoryUserCache = parsed;
      return parsed;
    }
  } catch (error) {
    console.warn('[Storage] AsyncStorage failed to read, utilizing in-memory cache:', error);
  }
  return memoryUserCache;
};

export const clearUserSession = async (): Promise<void> => {
  try {
    memoryUserCache = null;
    await AsyncStorage.removeItem(USER_KEY);
  } catch (error) {
    console.warn('[Storage] AsyncStorage failed to clear session:', error);
  }
};
