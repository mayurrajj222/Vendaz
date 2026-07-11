import React, { useState, useEffect } from 'react';
import { StatusBar, StyleSheet, View, ActivityIndicator } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { User } from './src/types/chat';
import { LoginScreen } from './src/screens/LoginScreen';
import { ChatScreen } from './src/screens/ChatScreen';
import { getUserSession, saveUserSession, clearUserSession } from './src/utils/storage';
import { BACKEND_HOST, setBackendHost } from './src/services/api';

function App() {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [backendHost, setHost] = useState(BACKEND_HOST);
  const [isLoadingSession, setIsLoadingSession] = useState(true);

  // Attempt to restore persistent session on boot
  useEffect(() => {
    const restoreSession = async () => {
      try {
        const cachedUser = await getUserSession();
        if (cachedUser) {
          setCurrentUser(cachedUser);
        }
      } catch (err) {
        console.warn('[App] Session restoration aborted:', err);
      } finally {
        setIsLoadingSession(false);
      }
    };
    restoreSession();
  }, []);

  const handleLogin = async (user: User, hostAddress: string) => {
    try {
      setBackendHost(hostAddress);
      setHost(hostAddress);
      await saveUserSession(user);
      setCurrentUser(user);
    } catch (err) {
      console.error('[App] Failed to save session:', err);
    }
  };

  const handleLogout = async () => {
    try {
      await clearUserSession();
      setCurrentUser(null);
    } catch (err) {
      console.error('[App] Failed to destroy session:', err);
    }
  };

  return (
    <SafeAreaProvider>
      <StatusBar barStyle="light-content" backgroundColor="#0F172A" />
      <View style={styles.container}>
        {isLoadingSession ? (
          <View style={styles.loaderContainer}>
            <ActivityIndicator size="large" color="#6366F1" />
          </View>
        ) : currentUser ? (
          <ChatScreen
            currentUser={currentUser}
            backendHost={backendHost}
            onLogout={handleLogout}
          />
        ) : (
          <LoginScreen onLogin={handleLogin} />
        )}
      </View>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0F172A',
  },
  loaderContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#0F172A',
  },
});

export default App;
