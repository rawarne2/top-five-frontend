import React from 'react';
import { StyleSheet, View } from 'react-native';
import { Text, useTheme } from 'react-native-paper';
import { Slider } from '@miblanchard/react-native-slider';

interface AgeRangeSelectorProps {
  minAge: number;
  maxAge: number;
  onValuesChange: (values: [number, number]) => void;
}

export const AgeRangeSelector: React.FC<AgeRangeSelectorProps> = ({
  minAge,
  maxAge,
  onValuesChange,
}) => {
  const theme = useTheme();

  return (
    <View style={styles.container}>
      <Text style={[styles.label, { color: theme.colors.onSurface }]}>
        Age Range: {minAge} – {maxAge} years
      </Text>
      <Slider
        value={[minAge, maxAge]}
        onValueChange={(values) => onValuesChange(values as [number, number])}
        minimumValue={18}
        maximumValue={99}
        step={1}
        minimumTrackTintColor={theme.colors.secondary}
        maximumTrackTintColor={theme.colors.outlineVariant}
        thumbTintColor={theme.colors.secondary}
        trackStyle={styles.track}
        containerStyle={styles.slider}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    padding: 12,
  },
  label: {
    fontSize: 16,
    textAlign: 'center',
    marginBottom: 20,
    fontWeight: '500',
  },
  slider: {
    height: 40,
  },
  track: {
    height: 4,
    borderRadius: 2,
  },
});
