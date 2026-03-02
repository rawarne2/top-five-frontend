import React, { useState, useRef, useEffect } from 'react';
import {
  StyleSheet,
  Text,
  View,
  Image,
  Dimensions,
  TouchableOpacity,
  Animated,
  SectionList,
} from 'react-native';
import { useTheme } from 'react-native-paper';
import { useFetchPotentialMatches } from '../hooks/queries';

const { width, height } = Dimensions.get('window');


const Card = ({ cardData, onSelectSection, selectedSection }) => {
  const theme = useTheme();

  const sections = [];
  const renderItem = ({ item }) => {
    return (
      <TouchableOpacity
        style={[
          styles.section,
          selectedSection === item.id && {
            borderColor: theme.colors.primary,
            borderWidth: 2,
            borderRadius: 20,
            // backgroundColor: theme.colors.primaryContainer,
          },
        ]}
        key={item.id}
        onPress={() => onSelectSection(item.id)}
      >
        {item.id === 'image' ? (
          cardData?.picture_urls.map((uri, i) => {
            return (
              <Image style={styles.thumbnail} source={{ uri: uri }} key={i} />
            );
          })
        ) : (
          <Text style={styles.text}>
            {item.id === 'name'
              ? `${cardData?.user_details?.first_name} ${cardData?.user_details?.last_name}, ${cardData?.age}`
              : cardData?.[item.id]}
          </Text>
        )}
      </TouchableOpacity>
    );
  };
  return (
    <SectionList
      sections={[
        { title: 'Photo', data: [{ id: 'image' }] },
        { title: 'Name', data: [{ id: 'name' }] },
        { title: 'Career', data: [{ id: 'job_title' }] },
        { title: 'Bio', data: [{ id: 'bio' }] },
      ]}
      renderItem={renderItem}
      renderSectionHeader={({ section: { title } }) => <Text>{title}</Text>}
      style={styles.card}
      contentContainerStyle={styles.cardContent}
    />
  );
};

export function SwipeCards() {
  const theme = useTheme();
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedSection, setSelectedSection] = useState(null);
  const [showWarning, setShowWarning] = useState(false);
  const position = useRef(new Animated.ValueXY({ x: 0, y: 0 })).current;
  const { data: cards, isLoading, isError } = useFetchPotentialMatches();

  useEffect(() => {
    position.setValue({ x: 0, y: 0 });
  }, [currentIndex]);

  const handleSelectSection = (sectionId) => {
    setSelectedSection(sectionId);
    setShowWarning(false);
  };

  const handleSwipe = (direction) => {
    if (!selectedSection) {
      setShowWarning(true);
      setTimeout(() => setShowWarning(false), 3000);
      return;
    }
    console.log(
      `Swiped ${direction} on user: ${cards[currentIndex].user_details?.first_name}, Selected section: ${selectedSection}`
    );

    Animated.timing(position, {
      toValue: { x: direction === 'right' ? width : -width, y: 0 },
      duration: 300,
      useNativeDriver: false,
    }).start(() => {
      setSelectedSection(null);
      setCurrentIndex((prev) => prev + 1);
      position.setValue({ x: 0, y: 0 });
    });
  };

  if (isLoading) {
    return (
      <View style={{ ...styles.container, backgroundColor: theme.colors.background, justifyContent: 'center' }}>
        <Text style={{ ...styles.emptyText, color: theme.colors.onBackground }}>Loading...</Text>
      </View>
    );
  }

  if (isError) {
    return (
      <View style={{ ...styles.container, backgroundColor: theme.colors.background, justifyContent: 'center' }}>
        <Image
          source={require('../../assets/top5-logo-square.png')}
          style={styles.emptyLogo}
        />
        <Text style={{ ...styles.emptyText, color: theme.colors.onBackground }}>
          Error loading potential matches
        </Text>
        <Text style={{ ...styles.emptySubtext, color: theme.colors.onSurfaceVariant }}>
          Please try again in a moment.
        </Text>
      </View>
    );
  }

  if (!cards || cards.length === 0 || currentIndex >= cards.length) {
    return (
      <View style={{ ...styles.container, backgroundColor: theme.colors.background, justifyContent: 'center' }}>
        <Image
          source={require('../../assets/top5-logo-square.png')}
          style={styles.emptyLogo}
        />
        <Text style={{ ...styles.emptyText, color: theme.colors.onBackground }}>
          No potential matches yet
        </Text>
        <Text style={{ ...styles.emptySubtext, color: theme.colors.onSurfaceVariant }}>
          Check back later for new profiles!
        </Text>
      </View>
    );
  }

  return (
    <View
      style={{ ...styles.container, backgroundColor: theme.colors.background }}
    >
      <View style={styles.cardContainer}>
        <Animated.View style={[styles.cardWrapper, position?.getLayout()]}>
          <Card
            cardData={cards[currentIndex]}
            onSelectSection={handleSelectSection}
            selectedSection={selectedSection}
            key={cards[currentIndex]?.user_details?.id}
          />
        </Animated.View>

        <View style={styles.buttonContainer}>
          <TouchableOpacity
            style={{ ...styles.button, backgroundColor: theme.colors.error }}
            onPress={() => handleSwipe('left')}
          >
            <Text style={styles.buttonText}>Nope</Text>
          </TouchableOpacity>
          <Image
            source={require('../../assets/top5-logo-square.png')}
            style={styles.logo}
          />
          <TouchableOpacity
            style={{ ...styles.button, backgroundColor: theme.colors.primary }}
            onPress={() => handleSwipe('right')}
          >
            <Text style={styles.buttonText}>Like</Text>
          </TouchableOpacity>
        </View>
        {showWarning && (
          <View style={styles.warning}>
            <Text style={styles.warningText}>Select a section</Text>
          </View>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
  },
  logo: {
    width: 80,
    height: 80,
  },
  cardContainer: {
    flex: 1,
    width: '100%',
    alignItems: 'center',
  },
  cardWrapper: {
    width: width - 40,
    height: height - 250,
    marginTop: 20,
  },
  card: {
    width: '100%',
    height: '100%',
    borderRadius: 20,
    borderWidth: 2,
    borderColor: 'grey',
    backgroundColor: 'white',
    overflow: 'hidden',
  },
  cardContent: {
    alignItems: 'center',
  },
  section: {
    width: '100%',
    alignItems: 'center',
    padding: 10,
    marginBottom: 10,
  },
  // thumbnail: {
  //   width: width - 60,
  //   height: width - 60,
  //   borderRadius: 20,
  // },
  text: {
    fontSize: 20,
    paddingVertical: 10,
    textAlign: 'center',
  },
  buttonContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    width: '90%',
    height: 80,
    marginVertical: 8,
    alignContent: 'center',
    alignItems: 'center',
  },
  button: {
    // flex: 1,
    justifyContent: 'center',
    // alignItems: 'center',
    width: width / 2 - 70,
    height: 80,
    borderRadius: 20,
    marginHorizontal: 10,
  },
  buttonText: {
    color: 'white',
    fontSize: 18,
    textAlign: 'center',
  },
  warning: {
    position: 'absolute',
    top: 10,
    left: 0,
    right: 0,
    backgroundColor: 'rgba(0,0,0,0.7)',
    padding: 10,
    alignItems: 'center',
  },
  warningText: {
    color: 'white',
    fontSize: 16,
  },
  imageScrollContainer: {
    alignItems: 'center',
    paddingHorizontal: 10,
  },
  infoContainer: {
    width: '100%',
    paddingHorizontal: 20,
    paddingVertical: 10,
  },
  subText: {
    fontSize: 16,
    color: 'grey',
    marginVertical: 2,
  },
  thumbnail: {
    width: width - 100,
    height: width - 100,
    borderRadius: 20,
    marginHorizontal: 10,
    resizeMode: 'cover',
  },
  emptyLogo: {
    width: 120,
    height: 120,
    marginBottom: 24,
  },
  emptyText: {
    fontSize: 24,
    fontWeight: '600',
    textAlign: 'center',
    marginBottom: 8,
  },
  emptySubtext: {
    fontSize: 16,
    textAlign: 'center',
    paddingHorizontal: 40,
  },
});
