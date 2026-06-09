import React from 'react';
import { StyleSheet, TouchableOpacity, View } from 'react-native';
import { Text, useTheme } from 'react-native-paper';
import { MaterialCommunityIcons } from '@expo/vector-icons';

interface InfoItemProps {
  icon: keyof typeof MaterialCommunityIcons.glyphMap;
  label: string;
  value?: string | null;
  onPress: () => void;
  showChevron?: boolean;
}

export const InfoItem = ({
  icon,
  label,
  value,
  onPress,
  showChevron = true,
}: InfoItemProps) => {
  const theme = useTheme();

  return (
    <TouchableOpacity
      onPress={onPress}
      style={[styles.container, { borderBottomColor: theme.colors.outlineVariant }]}
      activeOpacity={0.7}
    >
      <View style={styles.leftContent}>
        <MaterialCommunityIcons
          name={icon}
          size={22}
          color={theme.colors.primary}
        />
        <Text style={[styles.label, { color: theme.colors.onSurface }]}>
          {label}
        </Text>
      </View>

      <View style={styles.rightContent}>
        <Text
          style={[
            styles.value,
            { color: value ? theme.colors.onSurface : theme.colors.onSurfaceVariant },
            !value && styles.placeholder,
          ]}
          numberOfLines={1}
        >
          {value || 'Add'}
        </Text>
        {showChevron && (
          <MaterialCommunityIcons
            name='chevron-right'
            size={22}
            color={theme.colors.outline}
          />
        )}
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 14,
    paddingHorizontal: 4,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  leftContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    flex: 1,
  },
  rightContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    flex: 1,
    justifyContent: 'flex-end',
  },
  label: {
    fontSize: 16,
    fontWeight: '500',
  },
  value: {
    fontSize: 15,
    textAlign: 'right',
    flex: 1,
  },
  placeholder: {
    fontStyle: 'italic',
  },
});
