import React, { useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import {
  ActivityIndicator,
  Button,
  HelperText,
  Surface,
  Text,
  useTheme,
} from 'react-native-paper';
import { SelectField } from '../components/fields/SelectField';
import { AgeRangeSelector } from '../components/fields/AgeRangeField';
import { useProfileChoices, useFetchProfileQuery } from '../hooks/queries';
import { useUpdateProfile } from '../hooks/mutations';

/*
Shown once after signup. Matching requires the user's own `gender`, their
`preferred_gender`, and an age range — without these `potential_matches` returns
nothing. Saving `preferred_gender` clears the onboarding gate in the navigator.
*/
function OnboardingScreen() {
  const theme = useTheme();
  const { data: profile } = useFetchProfileQuery();
  const { data: choices, isLoading: loadingChoices } = useProfileChoices();
  const updateProfile = useUpdateProfile();

  const [gender, setGender] = useState<string | null>(null);
  const [preferredGender, setPreferredGender] = useState<string | null>(null);
  const [ageRange, setAgeRange] = useState<[number, number]>([
    profile?.min_preferred_age ?? 18,
    profile?.max_preferred_age ?? 99,
  ]);
  const [error, setError] = useState<string | null>(null);

  const canSubmit = !!gender && !!preferredGender;

  const handleFinish = async () => {
    if (!canSubmit) {
      setError('Please choose your gender and who you want to see.');
      return;
    }
    setError(null);
    try {
      await updateProfile.mutateAsync({
        gender: gender as any,
        preferred_gender: preferredGender as any,
        min_preferred_age: ageRange[0],
        max_preferred_age: ageRange[1],
      });
      // Profile cache now has preferred_gender → navigator swaps to the tabs.
    } catch (err) {
      setError('Could not save your preferences. Please try again.');
    }
  };

  if (loadingChoices || !choices) {
    return (
      <View
        style={{
          flex: 1,
          justifyContent: 'center',
          alignItems: 'center',
          backgroundColor: theme.colors.background,
        }}
      >
        <ActivityIndicator size='large' color={theme.colors.tertiary} />
      </View>
    );
  }

  return (
    <ScrollView
      contentContainerStyle={styles.container}
      style={{ backgroundColor: theme.colors.background }}
    >
      <Text
        variant='headlineMedium'
        style={[styles.title, { color: theme.colors.onBackground }]}
      >
        Welcome to Top 5
      </Text>
      <Text
        variant='bodyMedium'
        style={[styles.subtitle, { color: theme.colors.onBackground }]}
      >
        Tell us a little about who you are and who you'd like to meet.
      </Text>

      <Text
        variant='titleMedium'
        style={[styles.sectionLabel, { color: theme.colors.onBackground }]}
      >
        I am
      </Text>
      <Surface style={styles.selectorCard} elevation={2}>
        <SelectField
          choices={choices.gender}
          selectedValue={gender}
          onSelect={(v) => setGender(v as string)}
        />
      </Surface>

      <Text
        variant='titleMedium'
        style={[styles.sectionLabel, { color: theme.colors.onBackground }]}
      >
        Show me
      </Text>
      <Surface style={styles.selectorCard} elevation={2}>
        <SelectField
          choices={choices.gender}
          selectedValue={preferredGender}
          onSelect={(v) => setPreferredGender(v as string)}
        />
      </Surface>

      <Text
        variant='titleMedium'
        style={[styles.sectionLabel, { color: theme.colors.onBackground }]}
      >
        Age range
      </Text>
      <Surface style={styles.selectorCard} elevation={2}>
        <AgeRangeSelector
          minAge={ageRange[0]}
          maxAge={ageRange[1]}
          onValuesChange={setAgeRange}
        />
      </Surface>

      {error && (
        <HelperText type='error' visible style={{ color: theme.colors.error }}>
          {error}
        </HelperText>
      )}

      <Button
        mode='contained'
        style={styles.button}
        onPress={handleFinish}
        loading={updateProfile.isPending}
        disabled={updateProfile.isPending}
        testID='onboarding-finish'
      >
        Start matching
      </Button>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 20,
    paddingBottom: 40,
  },
  title: {
    fontWeight: '600',
    marginTop: 12,
  },
  subtitle: {
    marginBottom: 12,
  },
  sectionLabel: {
    marginTop: 20,
    marginBottom: 8,
    fontWeight: '600',
  },
  selectorCard: {
    borderRadius: 12,
    overflow: 'hidden',
  },
  button: {
    marginTop: 28,
  },
});

export default OnboardingScreen;
