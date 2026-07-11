import React from 'react';
import { View, StyleSheet, TouchableOpacity, Text } from 'react-native';

export interface AvatarOption {
  color: string;
  emoji: string;
}

export const AVATAR_OPTIONS: AvatarOption[] = [
  { color: '#8B5CF6', emoji: '🤖' },
  { color: '#EC4899', emoji: '🎨' },
  { color: '#10B981', emoji: '⚡' },
  { color: '#3B82F6', emoji: '💻' },
  { color: '#F59E0B', emoji: '🦊' },
  { color: '#EF4444', emoji: '🎧' },
  { color: '#06B6D4', emoji: '🥑' },
  { color: '#84CC16', emoji: '🚀' },
];

interface AvatarPickerProps {
  selectedAvatar: AvatarOption;
  onSelectAvatar: (avatar: AvatarOption) => void;
}

export const AvatarPicker: React.FC<AvatarPickerProps> = ({
  selectedAvatar,
  onSelectAvatar,
}) => {
  return (
    <View style={styles.container}>
      <Text style={styles.label}>Choose your avatar</Text>
      <View style={styles.grid}>
        {AVATAR_OPTIONS.map((item, index) => {
          const isSelected =
            selectedAvatar.color === item.color &&
            selectedAvatar.emoji === item.emoji;

          return (
            <TouchableOpacity
              key={index}
              style={[
                styles.avatarCircle,
                { backgroundColor: item.color },
                isSelected && styles.selectedCircle,
              ]}
              onPress={() => onSelectAvatar(item)}
              activeOpacity={0.7}
            >
              <Text style={styles.emojiText}>{item.emoji}</Text>
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginVertical: 16,
    width: '100%',
  },
  label: {
    fontSize: 12,
    fontWeight: '600',
    color: '#94A3B8',
    marginBottom: 12,
    textAlign: 'center',
    letterSpacing: 1,
    textTransform: 'uppercase',
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: 12,
  },
  avatarCircle: {
    width: 56,
    height: 56,
    borderRadius: 28,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: 'transparent',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.15,
    shadowRadius: 1.5,
    elevation: 2,
  },
  selectedCircle: {
    borderColor: '#FFFFFF',
    transform: [{ scale: 1.1 }],
    shadowColor: '#8B5CF6',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 4.5,
    elevation: 5,
  },
  emojiText: {
    fontSize: 26,
  },
});
