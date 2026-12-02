import React, { useState } from 'react';
import { View, StyleSheet, Image, ScrollView } from 'react-native';
import {
  ActivityIndicator,
  Button,
  HelperText,
  Text,
  TextInput,
  useTheme,
} from 'react-native-paper';
import { useForm, Controller } from 'react-hook-form';
import { useNavigation } from '@react-navigation/native';
import { useAuth } from '../contexts/AuthContext';
import { getApiError, useSignup } from '../hooks/mutations';

function SignupScreen() {
  const theme = useTheme();
  const navigation = useNavigation<any>();
  const [submitError, setSubmitError] = useState<string | null>(null);
  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm({
    defaultValues: {
      first_name: '',
      email: '',
      password: '',
      birthdate: '',
    },
  });

  const { mutateAsync, isPending } = useSignup(useAuth);

  const onSubmit = async (data) => {
    setSubmitError(null);
    try {
      const email = data.email.trim().toLowerCase();
      // Exactly the fields the backend's signup allowlist accepts.
      const result = await mutateAsync({
        first_name: data.first_name.trim(),
        email,
        password: data.password,
        birthdate: data.birthdate,
      });
      if (result.verificationRequired) {
        navigation.navigate('VerifyEmail', { email });
      }
      // Otherwise isLoggedIn flips and the navigator swaps to the app stack.
    } catch (err: any) {
      setSubmitError(
        getApiError(err, 'Could not create your account. Please try again.')
          .message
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
    <ScrollView
      contentContainerStyle={styles.scroll}
      style={{ backgroundColor: theme.colors.background }}
    >
      <Image
        source={require('../../assets/top5-logo.png')}
        style={styles.image}
      />
      <View style={styles.form}>
        <Controller
          control={control}
          rules={{ required: 'First name is required' }}
          render={({ field: { onChange, onBlur, value } }) => (
            <TextInput
              style={[styles.input, { backgroundColor: theme.colors.surface }]}
              placeholder='First name'
              placeholderTextColor={theme.colors.onSurfaceVariant}
              textColor={theme.colors.onSurface}
              onBlur={onBlur}
              onChangeText={onChange}
              value={value}
              error={!!errors.first_name}
              testID='firstname-input'
            />
          )}
          name='first_name'
        />
        {errors.first_name && (
          <HelperText type='error' visible>
            {errors.first_name.message as string}
          </HelperText>
        )}

        <Controller
          control={control}
          rules={{
            required: 'Email is required',
            pattern: { value: /^\S+@\S+$/i, message: 'Invalid email' },
          }}
          render={({ field: { onChange, onBlur, value } }) => (
            <TextInput
              style={[styles.input, { backgroundColor: theme.colors.surface }]}
              placeholder='Email'
              placeholderTextColor={theme.colors.onSurfaceVariant}
              textColor={theme.colors.onSurface}
              onBlur={onBlur}
              onChangeText={onChange}
              value={value}
              autoCapitalize='none'
              keyboardType='email-address'
              autoCorrect={false}
              textContentType='emailAddress'
              error={!!errors.email}
              testID='email-input'
            />
          )}
          name='email'
        />
        {errors.email && (
          <HelperText type='error' visible>
            {errors.email.message as string}
          </HelperText>
        )}

        <Controller
          control={control}
          rules={{
            required: 'Password is required',
            minLength: { value: 8, message: 'Use at least 8 characters' },
          }}
          render={({ field: { onChange, onBlur, value } }) => (
            <TextInput
              style={[styles.input, { backgroundColor: theme.colors.surface }]}
              placeholder='Password'
              placeholderTextColor={theme.colors.onSurfaceVariant}
              textColor={theme.colors.onSurface}
              onBlur={onBlur}
              onChangeText={onChange}
              value={value}
              secureTextEntry
              autoCorrect={false}
              textContentType='newPassword'
              error={!!errors.password}
              testID='password-input'
            />
          )}
          name='password'
        />
        {errors.password && (
          <HelperText type='error' visible>
            {errors.password.message as string}
          </HelperText>
        )}

        <Controller
          control={control}
          rules={{
            required: 'Birthdate is required',
            pattern: {
              value: /^\d{4}-\d{2}-\d{2}$/,
              message: 'Use format YYYY-MM-DD',
            },
          }}
          render={({ field: { onChange, onBlur, value } }) => (
            <TextInput
              style={[styles.input, { backgroundColor: theme.colors.surface }]}
              placeholder='Birthdate (YYYY-MM-DD)'
              placeholderTextColor={theme.colors.onSurfaceVariant}
              textColor={theme.colors.onSurface}
              onBlur={onBlur}
              onChangeText={onChange}
              value={value}
              autoCapitalize='none'
              keyboardType='numbers-and-punctuation'
              error={!!errors.birthdate}
              testID='birthdate-input'
            />
          )}
          name='birthdate'
        />
        {errors.birthdate && (
          <HelperText type='error' visible>
            {errors.birthdate.message as string}
          </HelperText>
        )}

        {submitError && (
          <HelperText type='error' visible testID='signup-error'>
            {submitError}
          </HelperText>
        )}

        <Button
          onPress={handleSubmit(onSubmit)}
          mode='contained'
          style={styles.button}
          testID='signup-submit'
        >
          Create account
        </Button>
        <Button
          onPress={() => navigation.navigate('Login')}
          mode='text'
          textColor={theme.colors.onBackground}
          style={styles.button}
        >
          Already have an account? Log in
        </Button>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scroll: {
    flexGrow: 1,
    paddingHorizontal: 20,
  },
  form: {
    paddingBottom: 24,
  },
  image: {
    width: '100%',
    height: 200,
  },
  input: {
    marginBottom: 4,
  },
  button: {
    marginTop: 8,
  },
});

export default SignupScreen;
