import React from 'react';
import { StyleSheet, View, VirtualizedList } from 'react-native';
import { Divider, Text, useTheme, Headline } from 'react-native-paper';
import { useNavigation } from '@react-navigation/native';
import MatchCardComponent from '../components/MatchCardComponent';
import { useFetchMatches } from '../hooks/queries';

const MatchesScreen = () => {
  const theme = useTheme();
  const navigation = useNavigation<any>();
  const matches = useFetchMatches();

  const openChat = (item) => {
    if (!item?.match_id) return;
    navigation.navigate('Chat', {
      matchId: item.match_id,
      name: item.first_name,
    });
  };

  const getItem = (data, index) => ({
    id: data[index].id,
    ...data[index],
  });

  const getItemCount = (data) => data?.length ?? 0;

  const renderItem = ({ item, index }) => (
    <MatchCardComponent
      data={item}
      isTop5={index < 5}
      index={index}
      key={index}
      onPress={() => openChat(item)}
    />
  );
  // TODO: remove `slice` when top 5 matches are specified when coming back from the backend

  const ListHeaderComponent = () => (
    <>
      <Headline
        style={[styles.titleText, { color: theme.colors.onBackground }]}
      >
        Top 5 Matches
      </Headline>
      {!matches.isLoading &&
        matches.data
          ?.slice(0, 5)
          .map((item, i) => renderItem({ item, index: i }))}
      <Divider style={{ backgroundColor: theme.colors.outlineVariant }} />
      <Headline style={{ color: theme.colors.onBackground }}>
        Recent Matches
      </Headline>
    </>
  );

  if (matches.isLoading) {
    return (
      <View
        style={{
          flex: 1,
          backgroundColor: theme.colors.background,
          justifyContent: 'center',
          alignItems: 'center',
        }}
      >
        <Text style={{ color: theme.colors.onBackground }}>Loading...</Text>
      </View>
    );
  }
  if (matches.isError) {
    return (
      <View
        style={{
          flex: 1,
          backgroundColor: theme.colors.background,
          justifyContent: 'center',
          alignItems: 'center',
        }}
      >
        <Text style={{ color: theme.colors.onBackground }}>
          Error loading matches
        </Text>
      </View>
    );
  }
  if (!matches.data || matches.data.length === 0) {
    return (
      <View style={{ backgroundColor: theme.colors.background, flex: 1, justifyContent: 'center', alignItems: 'center', paddingHorizontal: 24 }}>
        <Headline style={{ ...styles.emptyTitle, color: theme.colors.onBackground }}>No matches yet</Headline>
        <Text style={{ ...styles.emptySubtext, color: theme.colors.onBackground, opacity: 0.8 }}>
          When you get a match, it will show up here.
        </Text>
      </View>
    );
  }

  return (
    <View style={{ backgroundColor: theme.colors.background, flex: 1 }}>
      <VirtualizedList
        data={matches.data?.slice(5) ?? []}
        initialNumToRender={10}
        contentContainerStyle={styles.listContent}
        renderItem={({ item, index }) => (
          <MatchCardComponent data={item} isTop5={false} index={index} key={index} onPress={() => openChat(item)} />
        )}
        keyExtractor={(item) => item.id.toString()}
        getItemCount={getItemCount}
        getItem={getItem}
        ListHeaderComponent={ListHeaderComponent}
        collapsable // android only
      />
    </View>
  );
};

const styles = StyleSheet.create({
  listContent: {
    paddingHorizontal: 8,
    paddingBottom: 16,
  },
  titleText: {
    fontSize: 24,
    fontWeight: '600',
    paddingHorizontal: 8,
    paddingTop: 8,
    textAlign: 'left',
  },
  emptyTitle: {
    fontSize: 24,
    fontWeight: '600',
    textAlign: 'center',
    marginBottom: 8,
  },
  emptySubtext: {
    fontSize: 16,
    textAlign: 'center',
  },
});

export default MatchesScreen;
