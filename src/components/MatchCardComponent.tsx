import React from 'react';
import { View, StyleSheet } from 'react-native';
import { Avatar, Card, Text, useTheme } from 'react-native-paper';

const MatchCardComponent = ({ data, isTop5, index, onPress }) => {
  const theme = useTheme();
  const imageUri = data?.picture_url ?? data?.image;
  const firstName = data?.first_name ?? '';
  const lastName = data?.last_name ?? '';
  return (
    <Card
      mode='elevated'
      onPress={onPress}
      style={{
        ...styles.card,
        backgroundColor: theme.colors.surface,
        borderColor: theme.colors.outlineVariant,
      }}
      key={index}
    >
      <Card.Content style={styles.content}>
        <View>
          <Avatar.Image
            source={imageUri ? { uri: imageUri } : undefined}
            style={styles.image}
            size={72}
          />
        </View>
        <View style={styles.rightContent}>
          <View
            style={{ flexDirection: 'row', justifyContent: 'space-between' }}
          >
            <Text
              style={[styles.nameText, { color: theme.colors.onSurface }]}
              numberOfLines={2}
              ellipsizeMode='tail'
            >
              {`${firstName}${lastName ? ` ${lastName}` : ''}`}
            </Text>
            {!isTop5 && (
              <Text
                style={{
                  ...styles.timeText,
                  color: theme.colors.error,
                  fontWeight: '600',
                }}
              >{`48hrs`}</Text>
            )}
          </View>
          <Text
            numberOfLines={2}
            ellipsizeMode='tail'
            style={{ color: theme.colors.onSurfaceVariant }}
          >
            {data?.last_message ?? ''}
          </Text>
        </View>
      </Card.Content>
    </Card>
  );
};

const styles = StyleSheet.create({
  card: {
    margin: 1,
    height: 88,
    justifyContent: 'center',
    borderWidth: 2,
  },
  content: {
    flexDirection: 'row',
    height: 88,
    alignItems: 'center',
  },
  image: {
    flex: 1,
    alignSelf: 'center',
    justifyContent: 'center',
  },
  rightContent: {
    flex: 1,
    marginLeft: 16,
  },
  timeText: {
    fontSize: 16,
  },
  nameText: {
    fontSize: 20,
    fontWeight: 'condensedBold',
  },
});

export default MatchCardComponent;
