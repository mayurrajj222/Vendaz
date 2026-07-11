import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  SafeAreaView,
} from 'react-native';
import { User } from '../types/chat';
import { AvatarPicker, AVATAR_OPTIONS, AvatarOption } from '../components/AvatarPicker';
import { BACKEND_HOST } from '../services/api';

interface LoginScreenProps {
  onLogin: (user: User, host: string) => void;
}

export const LoginScreen: React.FC<LoginScreenProps> = ({ onLogin }) => {
  const [username, setUsername] = useState('');
  const [selectedAvatar, setSelectedAvatar] = useState<AvatarOption>(AVATAR_OPTIONS[0]);
  const [host, setHost] = useState(BACKEND_HOST);
  const [showSettings, setShowSettings] = useState(false);
  const [validationError, setValidationError] = useState('');

  const handleJoin = () => {
    setValidationError('');

    const trimmedUsername = username.trim();
    if (!trimmedUsername) {
      setValidationError('Please enter a username');
      return;
    }

    if (trimmedUsername.length < 3) {
      setValidationError('Username must be at least 3 characters');
      return;
    }

    if (trimmedUsername.length > 15) {
      setValidationError('Username must be under 15 characters');
      return;
    }

    const hostTrimmed = host.trim();
    if (!hostTrimmed) {
      setValidationError('Please enter a connection URL');
      return;
    }

    onLogin(
      {
        username: trimmedUsername,
        avatarColor: selectedAvatar.color,
        avatarEmoji: selectedAvatar.emoji,
      },
      hostTrimmed
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView
        style={styles.keyboardView}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContainer}
          keyboardShouldPersistTaps="handled"
        >
          <View style={styles.headerSection}>
            <Text style={styles.title}>Welcome to</Text>
            <Text style={styles.logoText}>Vendaz Chat</Text>
            <Text style={styles.subtitle}>
              Connect and collaborate instantly with your team.
            </Text>
          </View>

          <View style={styles.card}>
            <Text style={styles.inputLabel}>Enter Username</Text>
            <TextInput
              style={[styles.input, validationError ? styles.inputError : null]}
              placeholder="e.g. Alex"
              placeholderTextColor="#64748B"
              value={username}
              onChangeText={(text) => {
                setUsername(text);
                if (validationError) setValidationError('');
              }}
              maxLength={15}
              autoCapitalize="words"
              autoCorrect={false}
            />

            {validationError ? (
              <Text style={styles.errorText}>{validationError}</Text>
            ) : null}

            <AvatarPicker
              selectedAvatar={selectedAvatar}
              onSelectAvatar={setSelectedAvatar}
            />

            <TouchableOpacity
              style={styles.joinButton}
              onPress={handleJoin}
              activeOpacity={0.8}
            >
              <Text style={styles.joinButtonText}>Enter Chat Room</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.settingsToggle}
              onPress={() => setShowSettings(!showSettings)}
              activeOpacity={0.7}
            >
              <Text style={styles.settingsToggleText}>
                {showSettings ? 'Hide connection settings' : 'Advanced connection settings'}
              </Text>
            </TouchableOpacity>

            {showSettings ? (
              <View style={styles.settingsBox}>
                <Text style={styles.settingsLabel}>Backend address</Text>
                <TextInput
                  style={styles.settingsInput}
                  placeholder="10.0.2.2:3001"
                  placeholderTextColor="#64748B"
                  value={host}
                  onChangeText={setHost}
                  autoCapitalize="none"
                  autoCorrect={false}
                />
                <Text style={styles.settingsHelper}>
                  Use '10.0.2.2:3001' for Android Emulator, 'localhost:3001' for iOS Simulator, or your local machine IP (e.g. '192.168.1.10:3001') for physical devices.
                </Text>
              </View>
            ) : null}
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0F172A',
  },
  keyboardView: {
    flex: 1,
  },
  scrollContainer: {
    flexGrow: 1,
    justifyContent: 'center',
    padding: 24,
  },
  headerSection: {
    alignItems: 'center',
    marginBottom: 32,
  },
  title: {
    fontSize: 18,
    color: '#94A3B8',
    fontWeight: '500',
  },
  logoText: {
    fontSize: 36,
    fontWeight: '900',
    color: '#6366F1',
    letterSpacing: 1,
    marginTop: 4,
  },
  subtitle: {
    fontSize: 14,
    color: '#64748B',
    textAlign: 'center',
    marginTop: 8,
    lineHeight: 20,
    maxWidth: '80%',
  },
  card: {
    backgroundColor: '#1E293B',
    borderRadius: 24,
    padding: 24,
    borderWidth: 1,
    borderColor: '#334155',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.25,
    shadowRadius: 15,
    elevation: 8,
  },
  inputLabel: {
    fontSize: 11,
    fontWeight: '600',
    color: '#94A3B8',
    marginBottom: 8,
    letterSpacing: 1,
    textTransform: 'uppercase',
  },
  input: {
    backgroundColor: '#0F172A',
    borderColor: '#334155',
    borderWidth: 1,
    borderRadius: 12,
    color: '#F1F5F9',
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 16,
    marginBottom: 8,
  },
  inputError: {
    borderColor: '#EF4444',
  },
  errorText: {
    color: '#EF4444',
    fontSize: 12,
    marginBottom: 12,
    marginLeft: 4,
  },
  joinButton: {
    backgroundColor: '#6366F1',
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: 'center',
    marginTop: 8,
  },
  joinButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
  },
  settingsToggle: {
    alignItems: 'center',
    marginTop: 16,
    paddingVertical: 4,
  },
  settingsToggleText: {
    color: '#64748B',
    fontSize: 13,
    fontWeight: '600',
  },
  settingsBox: {
    marginTop: 16,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: '#334155',
  },
  settingsLabel: {
    fontSize: 11,
    fontWeight: '600',
    color: '#94A3B8',
    marginBottom: 6,
    textTransform: 'uppercase',
  },
  settingsInput: {
    backgroundColor: '#0F172A',
    borderColor: '#334155',
    borderWidth: 1,
    borderRadius: 8,
    color: '#F1F5F9',
    paddingHorizontal: 12,
    paddingVertical: 8,
    fontSize: 14,
  },
  settingsHelper: {
    fontSize: 11,
    color: '#64748B',
    lineHeight: 16,
    marginTop: 6,
    paddingHorizontal: 2,
  },
});
