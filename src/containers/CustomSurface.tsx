import React from 'react';
import { StyleSheet, View } from 'react-native';
import { Surface, Text, useTheme } from 'react-native-paper';

export interface CustomSurfaceProps {
  title: string;
  children: React.ReactNode;
}

export const CustomSurface: React.FC<CustomSurfaceProps> = ({
  title,
  children,
}) => {
  const theme = useTheme();

  return (
    <Surface
      style={[styles.container, { backgroundColor: theme.colors.surface }]}
      elevation={2}
    >
      <Text
        variant='titleLarge'
        style={[styles.title, { color: theme.colors.onSurface }]}
      >
        {title}
      </Text>
      <View style={styles.content}>{children}</View>
    </Surface>
  );
};

const styles = StyleSheet.create({
  container: {
    padding: 16,
    marginVertical: 8,
    borderRadius: 12,
  },
  title: {
    marginBottom: 12,
    fontWeight: '600',
  },
  content: {
    gap: 4,
  },
});
