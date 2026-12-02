import React, { useEffect, useRef, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import {
  ActivityIndicator,
  Button,
  HelperText,
  Text,
  TextInput,
  useTheme,
} from 'react-native-paper';
import { useNavigation, useRoute } from '@react-navigation/native';
import { useAuth } from '../contexts/AuthContext';
import {
  getApiError,
  useResendVerification,
  useVerifyEmail,
} from '../hooks/mutations';

/*
Two entry points:
 - from signup / a blocked login, with `email`: "check your inbox" + resend.
 - from the emailed deep link (`/verify?token=…`), with `token`: verifies
   immediately; success logs the user in and the navigator swaps stacks.
*/
function VerifyEmailScreen() {
  const theme = useTheme();
  const navigation = useNavigation<any>();
  const route = useRoute<any>();
  const token: string | undefined = route.params?.token;
  const [email, setEmail] = useState<string>(route.params?.email ?? '');
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const verify = useVerifyEmail(useAuth);
  const resend = useResendVerification();
  const attemptedToken = useRef<string | null>(null);

  useEffect(() => {
    if (!token || attemptedToken.current === token) return;
    attemptedToken.current = token;
    setError(null);
    verify.mutateAsync(token).catch((err) => {
      setError(
        getApiError(err, 'This verification link is invalid or has expired.')
          .message
      );
    });
  }, [token]);

  const onResend = async () => {
    setError(null);
    setNotice(null);
    try {
      await resend.mutateAsync(email.trim().toLowerCase());
      setNotice('If that address has an account, a new link is on its way.');
    } catch (err) {
      setError(getApiError(err).message);
    }
  };

  if (verify.isPending) {
    return (
      <ActivityIndicator
        size='large'
        color={theme.colors.tertiary}
        style={{ flex: 1, backgroundColor: theme.colors.background }}
        testID='verify-loading'
      />
    );
  }

  return (
    <View
      style={[styles.container, { backgroundColor: theme.colors.background }]}
    >
      <Text variant='headlineSmall' style={styles.title}>
        Verify your email
      </Text>
      <Text
        variant='bodyMedium'
        style={{ color: theme.colors.onSurfaceVariant }}
      >
        {token
          ? 'We could not verify your email with that link. Request a new one below.'
          : 'We sent you a link. Open it on this device to finish creating your account.'}
      </Text>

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
        testID='verify-email-input'
      />
      {error && (
        <HelperText type='error' visible testID='verify-error'>
          {error}
        </HelperText>
      )}
      {notice && (
        <HelperText type='info' visible testID='verify-notice'>
          {notice}
        </HelperText>
      )}
      <Button
        onPress={onResend}
        mode='contained'
        style={styles.button}
        loading={resend.isPending}
        disabled={resend.isPending || !/^\S+@\S+$/.test(email.trim())}
        testID='resend-button'
      >
        Resend verification email
      </Button>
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

export default VerifyEmailScreen;
