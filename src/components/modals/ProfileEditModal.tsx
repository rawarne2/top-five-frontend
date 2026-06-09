import React from 'react';
import {
  Modal,
  StyleSheet,
  TouchableOpacity,
  View,
  Dimensions,
} from 'react-native';
import { Text, useTheme } from 'react-native-paper';
import { MaterialCommunityIcons } from '@expo/vector-icons';

const { height: SCREEN_HEIGHT } = Dimensions.get('window');

interface ProfileEditModalProps {
  visible: boolean;
  onClose: () => void;
  onSave: () => void;
  title: string;
  children: React.ReactNode;
  height?: number;
  hasChanges?: boolean;
}

export const ProfileEditModal = ({
  visible,
  onClose,
  onSave,
  title,
  children,
  height = 70,
  hasChanges = false,
}: ProfileEditModalProps) => {
  const theme = useTheme();

  return (
    <Modal
      visible={visible}
      animationType='slide'
      transparent
      onRequestClose={onClose}
    >
      <View style={[styles.overlay, { backgroundColor: theme.colors.backdrop }]}>
        <View
          style={[
            styles.modalContent,
            {
              backgroundColor: theme.colors.surface,
              height: SCREEN_HEIGHT * (height / 100),
            },
          ]}
        >
          <View
            style={[
              styles.header,
              { borderBottomColor: theme.colors.outlineVariant },
            ]}
          >
            <TouchableOpacity onPress={onClose} style={styles.headerButton}>
              <MaterialCommunityIcons
                name='close'
                size={24}
                color={theme.colors.onSurface}
              />
            </TouchableOpacity>

            <Text
              style={[styles.title, { color: theme.colors.onSurface }]}
              numberOfLines={1}
            >
              {title}
            </Text>

            <TouchableOpacity
              onPress={onSave}
              style={styles.headerButton}
              disabled={!hasChanges}
            >
              <Text
                style={[
                  styles.saveText,
                  {
                    color: hasChanges
                      ? theme.colors.secondary
                      : theme.colors.outline,
                  },
                ]}
              >
                Save
              </Text>
            </TouchableOpacity>
          </View>

          <View style={styles.content}>{children}</View>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  modalContent: {
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    overflow: 'hidden',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1,
  },
  headerButton: {
    padding: 8,
    minWidth: 60,
    alignItems: 'center',
  },
  title: {
    fontSize: 18,
    fontWeight: '600',
    flex: 1,
    textAlign: 'center',
  },
  saveText: {
    fontSize: 16,
    fontWeight: '600',
  },
  content: {
    flex: 1,
    padding: 16,
  },
});
