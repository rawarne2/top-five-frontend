import React from 'react';
import { StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { Text, useTheme } from 'react-native-paper';
import { MaterialCommunityIcons } from '@expo/vector-icons';

export interface Choice {
  value: string;
  label: string;
}

interface SelectFieldProps<T> {
  choices: Choice[];
  selectedValue?: T | null;
  onSelect: (value: T) => void;
}

export function SelectField<T>({
  choices,
  selectedValue,
  onSelect,
}: SelectFieldProps<T>) {
  const theme = useTheme();

  return (
    <ScrollView style={styles.container}>
      {choices.map((choice) => {
        const isSelected = choice.value === selectedValue;

        return (
          <TouchableOpacity
            key={choice.value}
            style={[
              styles.option,
              { borderBottomColor: theme.colors.outlineVariant },
              isSelected && {
                backgroundColor: theme.colors.primaryContainer,
              },
            ]}
            onPress={() => onSelect(choice.value as T)}
            activeOpacity={0.7}
          >
            <Text
              style={[
                styles.optionText,
                { color: theme.colors.onSurface },
                isSelected && {
                  color: theme.colors.onPrimaryContainer,
                  fontWeight: '600',
                },
              ]}
            >
              {choice.label}
            </Text>

            {isSelected && (
              <MaterialCommunityIcons
                name='check'
                size={22}
                color={theme.colors.secondary}
              />
            )}
          </TouchableOpacity>
        );
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  option: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 16,
    paddingHorizontal: 12,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderRadius: 8,
    marginBottom: 2,
  },
  optionText: {
    fontSize: 16,
    flex: 1,
  },
});
