import React from 'react';
import { StyleSheet, View } from 'react-native';
import { Text, useTheme } from 'react-native-paper';
import { Picker } from '@react-native-picker/picker';

interface HeightFieldProps {
  feet: number;
  inches: number;
  onChangeFeet: (feet: number) => void;
  onChangeInches: (inches: number) => void;
}

export const HeightField = ({
  feet,
  inches,
  onChangeFeet,
  onChangeInches,
}: HeightFieldProps) => {
  const theme = useTheme();

  return (
    <View style={styles.container}>
      <View style={styles.pickerContainer}>
        <View style={styles.pickerWrapper}>
          <Text style={[styles.label, { color: theme.colors.onSurface }]}>
            Feet
          </Text>
          <View
            style={[
              styles.pickerFrame,
              {
                backgroundColor: theme.colors.surfaceVariant,
                borderColor: theme.colors.outlineVariant,
              },
            ]}
          >
            <Picker
              selectedValue={feet}
              onValueChange={(value) => onChangeFeet(Number(value))}
              style={styles.picker}
              itemStyle={{ color: theme.colors.onSurface }}
            >
              {Array.from({ length: 5 }, (_, i) => i + 3).map((num) => (
                <Picker.Item key={num} label={`${num} ft`} value={num} />
              ))}
            </Picker>
          </View>
        </View>

        <View style={styles.pickerWrapper}>
          <Text style={[styles.label, { color: theme.colors.onSurface }]}>
            Inches
          </Text>
          <View
            style={[
              styles.pickerFrame,
              {
                backgroundColor: theme.colors.surfaceVariant,
                borderColor: theme.colors.outlineVariant,
              },
            ]}
          >
            <Picker
              selectedValue={inches}
              onValueChange={(value) => onChangeInches(Number(value))}
              style={styles.picker}
              itemStyle={{ color: theme.colors.onSurface }}
            >
              {Array.from({ length: 12 }, (_, i) => i).map((num) => (
                <Picker.Item key={num} label={`${num} in`} value={num} />
              ))}
            </Picker>
          </View>
        </View>
      </View>

      <Text style={[styles.totalHeight, { color: theme.colors.onSurface }]}>
        {feet}' {inches}"
      </Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    padding: 8,
  },
  pickerContainer: {
    flexDirection: 'row',
    gap: 16,
    marginBottom: 16,
    width: '100%',
  },
  pickerWrapper: {
    flex: 1,
    alignItems: 'center',
  },
  label: {
    fontSize: 16,
    marginBottom: 8,
    fontWeight: '500',
  },
  pickerFrame: {
    width: '100%',
    borderRadius: 12,
    borderWidth: 1,
    overflow: 'hidden',
  },
  picker: {
    width: '100%',
    height: 150,
  },
  totalHeight: {
    fontSize: 24,
    fontWeight: '600',
  },
});
