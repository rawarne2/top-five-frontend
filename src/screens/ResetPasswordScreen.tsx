import React, { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import {
  Button,
  HelperText,
  Text,
  TextInput,
  useTheme,
} from 'react-native-paper';
import { useNavigation, useRoute } from '@react-navigation/native';
import { getApiError, useConfirmPasswordReset } from '../hooks/mutations';

// Opened by the emailed deep link `/reset?token=…`.
function ResetPasswordScreen() {
  const theme = useTheme();
  const navigation = useNavigation<any>();
  const route = useRoute<any>();
  const token: string | undefined = route.params?.token;
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);
  const confirm = useConfirmPasswordReset();

  const onSubmit = async () => {
    setError(null);
    try {
      await confirm.mutateAsync({ token, newPassword: password });
      setDone(true);
    } catch (err) {
      setError(
        getApiError(err, 'This reset link is invalid or has expired.').message
      );
    }
  };

  const canSubmit = !!token && !done;

  return (
    <View
      style={[styles.container, { backgroundColor: theme.colors.background }]}
    >
      <Text variant='headlineSmall' style={styles.title}>
        Choose a new password
      </Text>
      {!token && (
        <HelperText type='error' visible testID='reset-missing-token'>
          This reset link is missing its token. Request a new one.
        </HelperText>
      )}
      {done && (
        <Text variant='bodyMedium' testID='reset-done'>
          Your password has been changed. Log in with your new password.
        </Text>
      )}

      {canSubmit && (
        <>
          <TextInput
            style={[styles.input, { backgroundColor: theme.colors.surface }]}
            placeholder='New password'
            placeholderTextColor={theme.colors.onSurfaceVariant}
            textColor={theme.colors.onSurface}
            onChangeText={setPassword}
            value={password}
            secureTextEntry
            autoCorrect={false}
            textContentType='newPassword'
            testID='reset-password-input'
          />
          <HelperText type='info' visible>
            At least 8 characters, and not a common or all-numeric password.
          </HelperText>
        </>
      )}
      {error && (
        <HelperText type='error' visible testID='reset-error'>
          {error}
        </HelperText>
      )}
      {canSubmit && (
        <Button
          onPress={onSubmit}
          mode='contained'
          style={styles.button}
          loading={confirm.isPending}
          disabled={confirm.isPending || password.length < 8}
          testID='reset-submit'
        >
          Set new password
        </Button>
      )}
      <Button
        onPress={() =>
          navigation.navigate(done || token ? 'Login' : 'ForgotPassword')
        }
        mode='text'
        textColor={theme.colors.onBackground}
        style={styles.button}
      >
        {done || token ? 'Back to log in' : 'Request a new link'}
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

export default ResetPasswordScreen;
