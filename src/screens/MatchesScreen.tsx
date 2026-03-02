import React from 'react';
import { StyleSheet, View, VirtualizedList } from 'react-native';
import {
  Card,
  Divider,
  Text,
  useTheme,
  Headline,
  Title,
} from 'react-native-paper';
import MatchCardComponent from '../components/MatchCardComponent';
import { useFetchMatches } from '../hooks/queries';

const MatchesScreen = () => {
  const theme = useTheme();
  const matches = useFetchMatches();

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
    />
  );
  // TODO: remove `slice` when top 5 matches are specified when coming back from the backend

  const ListHeaderComponent = () => (
    <>
      <Headline style={styles.titleText}>Top 5 Matches</Headline>
      {!matches.isLoading &&
        matches.data
          ?.slice(0, 5)
          .map((item, i) => renderItem({ item, index: i }))}
      <Divider />
      <Headline>Recent Matches</Headline>
    </>
  );

  if (matches.isLoading) return <Text>Loading...</Text>;
  if (matches.isError) return <Text>Error loading matches</Text>;
  if (!matches.data || matches.data.length === 0) {
    return (
      <View style={{ backgroundColor: theme.colors.background, flex: 1, justifyContent: 'center', alignItems: 'center', paddingHorizontal: 24 }}>
        <Headline style={{ ...styles.emptyTitle, color: theme.colors.onBackground }}>No matches yet</Headline>
        <Text style={{ ...styles.emptySubtext, color: theme.colors.onSurfaceVariant }}>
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
        renderItem={({ item, index }) => (
          <MatchCardComponent data={item} isTop5={false} index={index} key={index} />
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
  // container: {
  //   flex: 1,
  // },
  titleText: {
    fontSize: 24,
    fontWeight: '600',
    paddingInline: 8,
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
