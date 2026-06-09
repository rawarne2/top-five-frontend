import React, { useState, useRef, useEffect } from 'react';
import {
  StyleSheet,
  Text,
  View,
  Image,
  Dimensions,
  TouchableOpacity,
  Animated,
} from 'react-native';
import { Snackbar, useTheme } from 'react-native-paper';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useFetchPotentialMatches } from '../hooks/queries';
import { useSwipe, SwipeResult } from '../hooks/mutations';
import { ProfileSwipeCard, RankSection } from '../components/ProfileSwipeCard';

const { width, height } = Dimensions.get('window');

export function SwipeCards() {
  const theme = useTheme();
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedSection, setSelectedSection] = useState<RankSection | null>(null);
  const [showWarning, setShowWarning] = useState(false);
  const [matchedName, setMatchedName] = useState<string | null>(null);
  const [swipeError, setSwipeError] = useState(false);
  const position = useRef(new Animated.ValueXY({ x: 0, y: 0 })).current;
  const { data: cards, isLoading, isError } = useFetchPotentialMatches();
  const { mutateAsync: sendSwipe } = useSwipe();

  useEffect(() => {
    position.setValue({ x: 0, y: 0 });
  }, [currentIndex]);

  const handleSelectSection = (sectionId: RankSection) => {
    setSelectedSection(sectionId);
    setShowWarning(false);
  };

  const handleSwipe = (direction: 'left' | 'right') => {
    if (!selectedSection) {
      setShowWarning(true);
      setTimeout(() => setShowWarning(false), 3000);
      return;
    }

    const card = cards[currentIndex];
    const toUser = card?.user ?? card?.user_details?.id;
    const action = direction === 'right' ? 'like' : 'pass';

    if (toUser) {
      sendSwipe({ toUser, action })
        .then((result: SwipeResult) => {
          if (result?.matched) {
            setMatchedName(result.match?.user?.first_name ?? 'someone');
          }
        })
        .catch((err) => {
          console.error('Error recording swipe:', err);
          setSwipeError(true);
        });
    }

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
      <View style={[styles.centered, { backgroundColor: theme.colors.background }]}>
        <Text style={[styles.emptyText, { color: theme.colors.onBackground }]}>Loading...</Text>
      </View>
    );
  }

  if (isError) {
    return (
      <View style={[styles.centered, { backgroundColor: theme.colors.background }]}>
        <Image
          source={require('../../assets/top5-logo-square.png')}
          style={styles.emptyLogo}
        />
        <Text style={[styles.emptyText, { color: theme.colors.onBackground }]}>
          Error loading potential matches
        </Text>
        <Text style={[styles.emptySubtext, { color: theme.colors.onBackground, opacity: 0.8 }]}>
          Please try again in a moment.
        </Text>
      </View>
    );
  }

  if (!cards || cards.length === 0 || currentIndex >= cards.length) {
    return (
      <View style={[styles.centered, { backgroundColor: theme.colors.background }]}>
        <Image
          source={require('../../assets/top5-logo-square.png')}
          style={styles.emptyLogo}
        />
        <Text style={[styles.emptyText, { color: theme.colors.onBackground }]}>
          No potential matches yet
        </Text>
        <Text style={[styles.emptySubtext, { color: theme.colors.onBackground, opacity: 0.8 }]}>
          Check back later for new profiles!
        </Text>
      </View>
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <View style={styles.cardContainer}>
        <Animated.View style={[styles.cardWrapper, position.getLayout()]}>
          <ProfileSwipeCard
            cardData={cards[currentIndex]}
            onSelectSection={handleSelectSection}
            selectedSection={selectedSection}
            key={cards[currentIndex]?.user_details?.id}
          />
        </Animated.View>

        <View style={styles.buttonContainer}>
          <TouchableOpacity
            style={[styles.actionButton, { backgroundColor: theme.colors.error }]}
            onPress={() => handleSwipe('left')}
            activeOpacity={0.8}
          >
            <MaterialCommunityIcons name="close" size={32} color={theme.colors.onError} />
          </TouchableOpacity>

          <Image
            source={require('../../assets/top5-logo-square.png')}
            style={styles.logo}
          />

          <TouchableOpacity
            style={[styles.actionButton, { backgroundColor: theme.colors.secondary }]}
            onPress={() => handleSwipe('right')}
            activeOpacity={0.8}
          >
            <MaterialCommunityIcons name="heart" size={30} color={theme.colors.onSecondary} />
          </TouchableOpacity>
        </View>

        {showWarning && (
          <View
            style={[
              styles.warning,
              { backgroundColor: theme.colors.inverseSurface },
            ]}
          >
            <MaterialCommunityIcons
              name="gesture-tap"
              size={18}
              color={theme.colors.inverseOnSurface}
              style={{ marginRight: 6 }}
            />
            <Text style={[styles.warningText, { color: theme.colors.inverseOnSurface }]}>
              Pick a highlight before swiping
            </Text>
          </View>
        )}
      </View>

      <Snackbar
        visible={!!matchedName}
        onDismiss={() => setMatchedName(null)}
        duration={4000}
        action={{ label: 'Nice!', onPress: () => setMatchedName(null) }}
      >
        {`It's a match with ${matchedName}! 🎉`}
      </Snackbar>
      <Snackbar
        visible={swipeError}
        onDismiss={() => setSwipeError(false)}
        duration={3000}
      >
        Couldn't save that swipe. Check your connection.
      </Snackbar>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
  },
  centered: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  logo: {
    width: 56,
    height: 56,
  },
  cardContainer: {
    flex: 1,
    width: '100%',
    alignItems: 'center',
  },
  cardWrapper: {
    width: width - 32,
    height: height - 220,
    marginTop: 8,
  },
  buttonContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    width: '100%',
    paddingVertical: 12,
    gap: 28,
  },
  actionButton: {
    width: 64,
    height: 64,
    borderRadius: 32,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.2,
    shadowRadius: 6,
    elevation: 5,
  },
  warning: {
    position: 'absolute',
    bottom: 100,
    left: 24,
    right: 24,
    flexDirection: 'row',
    paddingVertical: 12,
    paddingHorizontal: 16,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 12,
  },
  warningText: {
    fontSize: 15,
    fontWeight: '600',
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
