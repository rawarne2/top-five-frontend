import React, { useEffect, useState } from 'react';
import {
  FlatList,
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
  View,
} from 'react-native';
import {
  ActivityIndicator,
  IconButton,
  Text,
  TextInput,
  useTheme,
} from 'react-native-paper';
import { useMessages } from '../hooks/queries';
import { useSendMessage, Message } from '../hooks/mutations';
import { getSecureStoreUID } from '../utils/secureStoreManager';

function ChatScreen({ route }: any) {
  const theme = useTheme();
  const { matchId } = route.params;
  const [myId, setMyId] = useState<number | null>(null);
  const [draft, setDraft] = useState('');

  const { data: messages, isLoading, isError } = useMessages(matchId);
  const sendMessage = useSendMessage(matchId);

  useEffect(() => {
    getSecureStoreUID().then((id) => setMyId(id ? Number(id) : null));
  }, []);

  const handleSend = () => {
    const text = draft.trim();
    if (!text) return;
    setDraft('');
    sendMessage.mutate(text, {
      onError: () => setDraft(text), // restore the draft if the send fails
    });
  };

  const renderItem = ({ item }: { item: Message }) => {
    const mine = item.sender === myId;
    return (
      <View
        style={[
          styles.bubble,
          mine
            ? { alignSelf: 'flex-end', backgroundColor: theme.colors.secondary }
            : {
                alignSelf: 'flex-start',
                backgroundColor: theme.colors.surface,
                borderWidth: StyleSheet.hairlineWidth,
                borderColor: theme.colors.outlineVariant,
              },
        ]}
      >
        <Text
          style={{
            color: mine ? theme.colors.onSecondary : theme.colors.onSurface,
          }}
        >
          {item.text}
        </Text>
      </View>
    );
  };

  if (isLoading) {
    return (
      <View
        style={[
          styles.center,
          { flex: 1, backgroundColor: theme.colors.background },
        ]}
      >
        <ActivityIndicator size='large' color={theme.colors.tertiary} />
      </View>
    );
  }

  if (isError) {
    return (
      <View
        style={[styles.center, { backgroundColor: theme.colors.background }]}
      >
        <Text style={{ color: theme.colors.onBackground }}>
          Could not load this conversation.
        </Text>
      </View>
    );
  }

  return (
    <KeyboardAvoidingView
      style={{ flex: 1, backgroundColor: theme.colors.background }}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      keyboardVerticalOffset={80}
    >
      <FlatList
        data={messages ?? []}
        keyExtractor={(item: Message) => item.id.toString()}
        renderItem={renderItem}
        contentContainerStyle={styles.list}
        ListEmptyComponent={
          <View style={styles.center}>
            <Text style={{ color: theme.colors.onBackground }}>
              Say hello 👋
            </Text>
          </View>
        }
      />
      <View
        style={[
          styles.inputRow,
          {
            borderTopColor: theme.colors.outlineVariant,
            backgroundColor: theme.colors.surface,
          },
        ]}
      >
        <TextInput
          style={styles.input}
          mode='outlined'
          placeholder='Message'
          placeholderTextColor={theme.colors.onSurfaceVariant}
          textColor={theme.colors.onSurface}
          outlineColor={theme.colors.outline}
          activeOutlineColor={theme.colors.primary}
          value={draft}
          onChangeText={setDraft}
          multiline
          testID='chat-input'
        />
        <IconButton
          icon='send'
          mode='contained'
          containerColor={theme.colors.secondary}
          iconColor={theme.colors.onSecondary}
          onPress={handleSend}
          disabled={!draft.trim() || sendMessage.isPending}
          testID='chat-send'
        />
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  list: {
    padding: 12,
    flexGrow: 1,
  },
  bubble: {
    maxWidth: '78%',
    borderRadius: 16,
    paddingHorizontal: 14,
    paddingVertical: 8,
    marginVertical: 4,
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 6,
    borderTopWidth: StyleSheet.hairlineWidth,
  },
  input: {
    flex: 1,
    maxHeight: 120,
  },
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
});

export default ChatScreen;
