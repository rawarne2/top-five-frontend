import React from 'react';
import { StyleSheet, ScrollView, TouchableOpacity, View } from 'react-native';
import { Text, Chip, useTheme } from 'react-native-paper';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Choice } from '../../types/profile';

interface MultiSelectFieldProps {
  choices: Choice[];
  selectedValues: string[];
  onSelect: (values: string[]) => void;
  maxSelections?: number;
}

export const MultiSelectField = ({
  choices,
  selectedValues,
  onSelect,
  maxSelections,
}: MultiSelectFieldProps) => {
  const theme = useTheme();

  const toggleSelection = (value: string) => {
    if (selectedValues.includes(value)) {
      onSelect(selectedValues.filter((v) => v !== value));
    } else if (!maxSelections || selectedValues.length < maxSelections) {
      onSelect([...selectedValues, value]);
    }
  };

  return (
    <View style={styles.container}>
      {selectedValues.length > 0 && (
        <View
          style={[
            styles.selectedContainer,
            { borderBottomColor: theme.colors.outlineVariant },
          ]}
        >
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.chipsContainer}
          >
            {selectedValues.map((value) => {
              const choice = choices.find((c) => c.value === value);
              if (!choice) return null;

              return (
                <Chip
                  key={value}
                  onClose={() => toggleSelection(value)}
                  style={[
                    styles.chip,
                    { backgroundColor: theme.colors.primaryContainer },
                  ]}
                  textStyle={{ color: theme.colors.onPrimaryContainer }}
                >
                  {choice.label}
                </Chip>
              );
            })}
          </ScrollView>
        </View>
      )}

      <ScrollView style={styles.choicesList}>
        {choices.map((choice) => {
          const isSelected = selectedValues.includes(choice.value);
          const isDisabled =
            !isSelected &&
            maxSelections !== undefined &&
            selectedValues.length >= maxSelections;

          return (
            <TouchableOpacity
              key={choice.value}
              style={[
                styles.option,
                { borderBottomColor: theme.colors.outlineVariant },
                isSelected && {
                  backgroundColor: theme.colors.primaryContainer,
                },
                isDisabled && styles.optionDisabled,
              ]}
              onPress={() => toggleSelection(choice.value)}
              disabled={isDisabled}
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
                  isDisabled && { color: theme.colors.outline },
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

      {maxSelections && (
        <Text style={[styles.notice, { color: theme.colors.onSurfaceVariant }]}>
          Select up to {maxSelections} options
        </Text>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  selectedContainer: {
    borderBottomWidth: StyleSheet.hairlineWidth,
    paddingVertical: 8,
  },
  chipsContainer: {
    paddingHorizontal: 4,
    gap: 8,
  },
  chip: {
    marginRight: 4,
  },
  choicesList: {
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
  optionDisabled: {
    opacity: 0.5,
  },
  optionText: {
    fontSize: 16,
    flex: 1,
  },
  notice: {
    textAlign: 'center',
    padding: 8,
    fontSize: 14,
  },
});
