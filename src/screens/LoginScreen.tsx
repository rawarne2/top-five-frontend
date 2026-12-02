import React, { useState } from 'react';
import { View, StyleSheet, Image } from 'react-native';
import {
  ActivityIndicator,
  Button,
  Text,
  TextInput,
  useTheme,
} from 'react-native-paper';
import { useForm, Controller } from 'react-hook-form';
import { useNavigation } from '@react-navigation/native';
import { useAuth } from '../contexts/AuthContext';
import { getApiError, useLogin } from '../hooks/mutations';

function LoginScreen() {
  const theme = useTheme();
  const navigation = useNavigation<any>();
  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm({
    defaultValues: {
      email: '',
      password: '',
    },
  });

  const { mutateAsync, isPending } = useLogin(useAuth);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const onSubmit = async (data) => {
    setSubmitError(null);
    const email = data.email.trim().toLowerCase();
    try {
      await mutateAsync({ email, password: data.password });
      // On success, isLoggedIn flips and the navigator swaps to the app stack.
    } catch (err) {
      const apiError = getApiError(err, 'Could not log in. Please try again.');
      if (apiError.code === 'email_not_verified') {
        navigation.navigate('VerifyEmail', { email });
        return;
      }
      setSubmitError(
        apiError.status === 401 ? 'Incorrect email or password.' : apiError.message
      );
    }
  };

  if (isPending)
    return (
      <ActivityIndicator
        size='large'
        color={theme.colors.tertiary}
        style={{ flex: 1, backgroundColor: theme.colors.background }}
      />
    );

  return (
    <View
      style={{
        flex: 1,
        marginTop: 40,
        paddingHorizontal: 20,
        flexDirection: 'column',
        backgroundColor: theme.colors.background,
      }}
    >
      <Image
        source={require('../../assets/top5-logo.png')}
        style={styles.image}
      />
      <View style={styles.form}>
        <Controller
          control={control}
          rules={{
            required: 'Email is required',
            pattern: { value: /^\S+@\S+$/i, message: 'Invalid email' },
          }}
          render={({ field: { onChange, onBlur, value } }) => (
            <TextInput
              style={{
                ...styles.input,
                backgroundColor: theme.colors.surface,
                borderBottomColor: theme.colors.secondary,
              }}
              placeholder='Email'
              placeholderTextColor={theme.colors.onSurfaceVariant}
              textColor={theme.colors.onSurface}
              onBlur={onBlur}
              onChangeText={onChange}
              value={value}
              autoCapitalize='none'
              keyboardType='email-address'
              error={!!errors.email}
              autoCorrect={false}
              textContentType='emailAddress'
              testID='email-input'
            />
          )}
          name='email'
          shouldUnregister
        />
        {errors.email && (
          <Text style={{ color: theme.colors.error }} testID='email-error'>
            {errors.email.message}
          </Text>
        )}
        <Controller
          control={control}
          rules={{
            required: 'Please enter your password',
          }}
          render={({ field: { onChange, onBlur, value } }) => (
            <TextInput
              style={{
                ...styles.input,
                backgroundColor: theme.colors.surface,
                borderBottomColor: theme.colors.secondary,
              }}
              placeholder='Password'
              placeholderTextColor={theme.colors.onSurfaceVariant}
              textColor={theme.colors.onSurface}
              onBlur={onBlur}
              onChangeText={onChange}
              value={value}
              secureTextEntry
              error={!!errors.password}
              autoCorrect={false}
              keyboardType='default'
              textContentType='password'
              testID='password-input'
            />
          )}
          name='password'
        />
        {errors.password && (
          <Text style={{ color: theme.colors.error }} testID='password-error'>
            {errors.password.message}
          </Text>
        )}
        {submitError && (
          <Text style={{ color: theme.colors.error }} testID='login-error'>
            {submitError}
          </Text>
        )}
        <Button
          onPress={handleSubmit(onSubmit)}
          mode='contained-tonal'
          style={{
            marginTop: 8,
          }}
          testID='login-button'
        >
          {'Login'}
        </Button>
        <Button
          onPress={() => navigation.navigate('Signup')}
          mode='contained-tonal'
          style={{
            marginVertical: 4,
          }}
          testID='signup-button'
        >
          {'Sign Up'}
        </Button>
        <Button
          onPress={() => navigation.navigate('ForgotPassword')}
          mode='text'
          textColor={theme.colors.onBackground}
          testID='forgot-password-button'
        >
          {'Forgot password?'}
        </Button>
      </View>
    </View>
  );
}
const styles = StyleSheet.create({
  container: {
    margin: 20,
    height: '100%',
  },
  scrollContainer: {
    flexDirection: 'column',
    justifyContent: 'flex-start',
  },
  scrollView: {
    paddingTop: 0,
  },
  form: {
    paddingBottom: 0,
  },
  image: {
    width: '100%',
    height: 240,
  },
  input: {
    height: 36,
    borderBottomWidth: 2,
    padding: 4,
    marginBottom: 4,
  },
});

export default LoginScreen;
