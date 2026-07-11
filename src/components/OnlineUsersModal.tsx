import React from 'react';
import {
  Modal,
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  FlatList,
  TouchableWithoutFeedback,
} from 'react-native';
import { User } from '../types/chat';

interface OnlineUsersModalProps {
  visible: boolean;
  onClose: () => void;
  onlineUsers: User[];
  currentUser: User | null;
}

export const OnlineUsersModal: React.FC<OnlineUsersModalProps> = ({
  visible,
  onClose,
  onlineUsers,
  currentUser,
}) => {
  return (
    <Modal
      transparent
      visible={visible}
      animationType="fade"
      onRequestClose={onClose}
    >
      <TouchableWithoutFeedback onPress={onClose}>
        <View style={styles.backdrop}>
          <TouchableWithoutFeedback>
            <View style={styles.modalContent}>
              <View style={styles.header}>
                <Text style={styles.title}>Online Users ({onlineUsers.length})</Text>
                <TouchableOpacity onPress={onClose} activeOpacity={0.7}>
                  <Text style={styles.closeBtn}>Close</Text>
                </TouchableOpacity>
              </View>

              <FlatList
                data={onlineUsers}
                keyExtractor={(item) => item.username}
                ItemSeparatorComponent={() => <View style={styles.separator} />}
                contentContainerStyle={styles.listContainer}
                renderItem={({ item }) => {
                  const isSelf = currentUser && item.username === currentUser.username;
                  return (
                    <View style={styles.userRow}>
                      <View
                        style={[
                          styles.avatar,
                          { backgroundColor: item.avatarColor },
                        ]}
                      >
                        <Text style={styles.avatarEmoji}>
                          {item.avatarEmoji || '👤'}
                        </Text>
                      </View>
                      <View style={styles.nameWrapper}>
                        <Text style={styles.username}>
                          {item.username}
                          {isSelf && <Text style={styles.selfTag}> (You)</Text>}
                        </Text>
                        <View style={styles.statusWrapper}>
                          <View style={styles.pulseDot} />
                          <Text style={styles.statusText}>Active Now</Text>
                        </View>
                      </View>
                    </View>
                  );
                }}
              />
            </View>
          </TouchableWithoutFeedback>
        </View>
      </TouchableWithoutFeedback>
    </Modal>
  );
};

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.75)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  modalContent: {
    width: '100%',
    maxHeight: '65%',
    backgroundColor: '#1E293B',
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#334155',
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.3,
    shadowRadius: 20,
    elevation: 10,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderColor: '#334155',
  },
  title: {
    fontSize: 16,
    fontWeight: '700',
    color: '#F1F5F9',
  },
  closeBtn: {
    fontSize: 14,
    color: '#6366F1',
    fontWeight: '600',
  },
  listContainer: {
    padding: 16,
  },
  userRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
  },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  avatarEmoji: {
    fontSize: 20,
  },
  nameWrapper: {
    flexDirection: 'column',
    justifyContent: 'center',
  },
  username: {
    fontSize: 14,
    fontWeight: '600',
    color: '#F1F5F9',
  },
  selfTag: {
    color: '#6366F1',
    fontWeight: 'normal',
    fontSize: 12,
  },
  statusWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 2,
  },
  pulseDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#10B981',
    marginRight: 6,
  },
  statusText: {
    fontSize: 10,
    color: '#94A3B8',
  },
  separator: {
    height: 1,
    backgroundColor: '#334155',
    marginVertical: 4,
  },
});
