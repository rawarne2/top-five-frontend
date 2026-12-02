import React, { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import {
  Button,
  HelperText,
  Text,
  TextInput,
  useTheme,
} from 'react-native-paper';
import { useNavigation } from '@react-navigation/native';
import { getApiError, useRequestPasswordReset } from '../hooks/mutations';

function ForgotPasswordScreen() {
  const theme = useTheme();
  const navigation = useNavigation<any>();
  const [email, setEmail] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [sent, setSent] = useState(false);
  const request = useRequestPasswordReset();

  const onSubmit = async () => {
    setError(null);
    try {
      await request.mutateAsync(email.trim().toLowerCase());
      setSent(true);
    } catch (err) {
      setError(getApiError(err).message);
    }
  };

  return (
    <View
      style={[styles.container, { backgroundColor: theme.colors.background }]}
    >
      <Text variant='headlineSmall' style={styles.title}>
        Reset your password
      </Text>
      <Text
        variant='bodyMedium'
        style={{ color: theme.colors.onSurfaceVariant }}
      >
        {sent
          ? 'If that address has an account, we sent a reset link. Open it on this device to choose a new password.'
          : "Enter your email and we'll send you a link to choose a new password."}
      </Text>

      {!sent && (
        <TextInput
          style={[styles.input, { backgroundColor: theme.colors.surface }]}
          placeholder='Email'
          placeholderTextColor={theme.colors.onSurfaceVariant}
          textColor={theme.colors.onSurface}
          onChangeText={setEmail}
          value={email}
          autoCapitalize='none'
          keyboardType='email-address'
          autoCorrect={false}
          textContentType='emailAddress'
          testID='forgot-email-input'
        />
      )}
      {error && (
        <HelperText type='error' visible testID='forgot-error'>
          {error}
        </HelperText>
      )}
      {!sent && (
        <Button
          onPress={onSubmit}
          mode='contained'
          style={styles.button}
          loading={request.isPending}
          disabled={request.isPending || !/^\S+@\S+$/.test(email.trim())}
          testID='forgot-submit'
        >
          Send reset link
        </Button>
      )}
      <Button
        onPress={() => navigation.navigate('Login')}
        mode='text'
        textColor={theme.colors.onBackground}
        style={styles.button}
      >
        Back to log in
      </Button>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, paddingHorizontal: 20, paddingTop: 40 },
  title: { marginBottom: 8 },
  input: { marginTop: 16, marginBottom: 4 },
  button: { marginTop: 8 },
});

export default ForgotPasswordScreen;
