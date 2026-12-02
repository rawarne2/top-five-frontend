import React from 'react';
import { ActivityIndicator, useTheme } from 'react-native-paper';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { useAuth } from '../contexts/AuthContext';
import { useFetchProfileQuery } from '../hooks/queries';
import LoginScreen from '../screens/LoginScreen';
import SignupScreen from '../screens/SignupScreen';
import VerifyEmailScreen from '../screens/VerifyEmailScreen';
import ForgotPasswordScreen from '../screens/ForgotPasswordScreen';
import ResetPasswordScreen from '../screens/ResetPasswordScreen';
import OnboardingScreen from '../screens/OnboardingScreen';
import ChatScreen from '../screens/ChatScreen';
import TabNavigator from './TabNavigator';

const Stack = createNativeStackNavigator();

// Logged-in tree. Until the user has set a `preferred_gender`, matching can't
// work, so we route them through onboarding first.
const LoggedInNavigator = () => {
  const theme = useTheme();
  const { data: profile, isLoading } = useFetchProfileQuery();

  if (isLoading) {
    return (
      <ActivityIndicator
        size='large'
        color={theme.colors.tertiary}
        style={{ flex: 1, backgroundColor: theme.colors.background }}
      />
    );
  }

  const needsOnboarding = !profile?.preferred_gender;

  return (
    <Stack.Navigator id={'AppStack' as undefined} screenOptions={{ headerShown: false }}>
      {needsOnboarding ? (
        <Stack.Screen name='Onboarding' component={OnboardingScreen} />
      ) : (
        <>
          <Stack.Screen name='Tabs' component={TabNavigator} />
          <Stack.Screen
            name='Chat'
            component={ChatScreen}
            options={({ route }: any) => ({
              headerShown: true,
              title: route.params?.name ?? 'Chat',
              headerStyle: { backgroundColor: theme.colors.background },
              headerTintColor: theme.colors.onBackground,
              headerTitleStyle: { fontWeight: '600' },
            })}
          />
        </>
      )}
    </Stack.Navigator>
  );
};

const MainComponents = () => {
  const { isLoggedIn } = useAuth();

  if (isLoggedIn) {
    return <LoggedInNavigator />;
  }

  return (
    <Stack.Navigator id={'AuthStack' as undefined} screenOptions={{ headerShown: false }}>
      <Stack.Screen name='Login' component={LoginScreen} />
      <Stack.Screen name='Signup' component={SignupScreen} />
      <Stack.Screen name='VerifyEmail' component={VerifyEmailScreen} />
      <Stack.Screen name='ForgotPassword' component={ForgotPasswordScreen} />
      <Stack.Screen name='ResetPassword' component={ResetPasswordScreen} />
    </Stack.Navigator>
  );
};

export default MainComponents;
