import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useState } from 'react';

import {
  ActivityIndicator,
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';

import AddToPlaylistSheet from '../components/AddToPlaylistSheet';
import EmptyState from '../components/EmptyState';
import IconButton from '../components/IconButton';
import Screen from '../components/Screen';
import SeekBar from '../components/SeekBar';

import { COLORS, MAX_WIDTH } from '../constants/theme';

import { useLibraryStore } from '../store/useLibraryStore';
import { useSong } from '../store/useMusicStore';
import { usePlayerStore } from '../store/usePlayerStore';

import { goBack } from '../utils/navigation';

const MOOD_COLORS = {
  Happy: '#FFF0B3',
  Chill: '#BDE8D5',
  Energetic: '#FFD6A5',
  Focus: '#E5D2FA',
  Sad: '#BDE0FE',
  Romantic: '#FFC8DD',
};

export default function NowPlayingScreen() {
  const {
    currentId,
    isPlaying,
    isLoading,
    position,
    duration,
    error,
    shuffle,
    repeat,
  } = usePlayerStore();

  const {
    toggle,
    next,
    previous,
    seek,
    toggleShuffle,
    cycleRepeat,
  } = usePlayerStore.getState();

  const song = useSong(currentId);

  const isFavorite = useLibraryStore(
    (s) => s.favorites.includes(currentId)
  );

  const toggleFavorite = useLibraryStore(
    (s) => s.toggleFavorite
  );

  const [sheet, setSheet] = useState(false);

  const { width, height } = useWindowDimensions();

  const art = Math.min(
    width - 80,
    height * 0.38,
    MAX_WIDTH / 1.8
  );

  if (!song) {
    return (
      <Screen
        back
        title="Now Playing"
        backIcon="chevron-down"
      >
        <EmptyState
          title="Nothing is playing"
          message="Pick a song to start listening."
          actionTitle="Go back"
          onAction={goBack}
        />
      </Screen>
    );
  }

  return (
    <Screen>
      <LinearGradient
        colors={[
          '#F0E5FA',
          '#FFF8F5',
          '#FFE8EF',
        ]}
        style={styles.container}
      >
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.content}
        >
          {/* HEADER */}

          <View style={styles.header}>
            <Pressable
              style={styles.headerButton}
              onPress={goBack}
              accessibilityLabel="Close player"
            >
              <Ionicons
                name="chevron-down"
                size={26}
                color="#493653"
              />
            </Pressable>

            <View style={styles.headerCenter}>
              <Text style={styles.brand}>
                MOODIFY MUSIC
              </Text>

              <Text style={styles.headerTitle}>
                Now Playing
              </Text>
            </View>

            <Pressable
              style={styles.headerButton}
              onPress={() => setSheet(true)}
              accessibilityLabel="Add to playlist"
            >
              <Ionicons
                name="ellipsis-horizontal"
                size={25}
                color="#493653"
              />
            </Pressable>
          </View>

          {/* ALBUM COVER */}

          <View style={styles.artworkContainer}>
            <LinearGradient
              colors={[
                '#E5D2FA',
                '#FFC8DD',
                '#FFD6A5',
              ]}
              style={styles.artworkFrame}
            >
              <Image
                source={song.cover}
                style={[
                  styles.cover,
                  {
                    width: art,
                    height: art,
                  },
                ]}
              />

              <Text style={styles.sparkle}>
                ✦
              </Text>
            </LinearGradient>
          </View>

          {/* SONG INFORMATION */}

          <View style={styles.titleRow}>
            <View style={styles.flex}>
              <Text style={styles.title}>
                {song.title}
              </Text>

              <Text style={styles.artist}>
                {song.artist}
              </Text>

              <Text style={styles.album}>
                {song.album}
              </Text>
            </View>

            <Pressable
              style={styles.favoriteButton}
              onPress={() => toggleFavorite(song.id)}
              accessibilityLabel={
                isFavorite
                  ? 'Remove from favorites'
                  : 'Add to favorites'
              }
            >
              <Ionicons
                name={
                  isFavorite
                    ? 'heart'
                    : 'heart-outline'
                }
                size={27}
                color="#C16BA0"
              />
            </Pressable>

            <Pressable
              style={styles.addButton}
              onPress={() => setSheet(true)}
              accessibilityLabel="Add to playlist"
            >
              <Ionicons
                name="add-circle-outline"
                size={27}
                color="#7651A6"
              />
            </Pressable>
          </View>

          {/* MOOD AND GENRE */}

          <View style={styles.tags}>
            {song.mood ? (
              <View
                style={[
                  styles.tag,
                  {
                    backgroundColor:
                      MOOD_COLORS[song.mood] ||
                      '#E5D2FA',
                  },
                ]}
              >
                <Ionicons
                  name="sparkles-outline"
                  size={15}
                  color="#493653"
                />

                <Text style={styles.tagText}>
                  {song.mood}
                </Text>
              </View>
            ) : null}

            <View style={styles.genreTag}>
              <Ionicons
                name="musical-notes-outline"
                size={15}
                color="#7651A6"
              />

              <Text style={styles.tagText}>
                {song.genre}
              </Text>
            </View>
          </View>

          {/* ERROR FEEDBACK */}

          {error ? (
            <View
              style={styles.error}
              accessibilityLiveRegion="assertive"
            >
              <Ionicons
                name="alert-circle"
                size={20}
                color={COLORS.error}
              />

              <Text style={styles.errorText}>
                {error}
              </Text>
            </View>
          ) : null}

          {/* PROGRESS BAR */}

          <View style={styles.progressCard}>
            <SeekBar
              position={position}
              duration={duration}
              onSeek={seek}
            />
          </View>

          {/* MUSIC CONTROLS */}

          <View style={styles.controls}>
            <IconButton
              name="shuffle"
              label="Shuffle"
              selected={shuffle}
              color={
                shuffle
                  ? COLORS.primary
                  : COLORS.textSecondary
              }
              onPress={toggleShuffle}
            />

            <IconButton
              name="play-skip-back"
              label="Previous track"
              size={30}
              onPress={previous}
            />

            <Pressable
              onPress={toggle}
              accessibilityRole="button"
              accessibilityLabel={
                isPlaying ? 'Pause' : 'Play'
              }
            >
              <LinearGradient
                colors={[
                  '#CDB4F6',
                  '#FFC8DD',
                ]}
                style={styles.play}
              >
                {isLoading ? (
                  <ActivityIndicator
                    size="large"
                    color="#493653"
                  />
                ) : (
                  <Ionicons
                    name={
                      error
                        ? 'refresh'
                        : isPlaying
                        ? 'pause'
                        : 'play'
                    }
                    size={36}
                    color="#493653"
                  />
                )}
              </LinearGradient>
            </Pressable>

            <IconButton
              name="play-skip-forward"
              label="Next track"
              size={30}
              onPress={() => next()}
            />

            <View>
              <IconButton
                name="repeat"
                label={`Repeat: ${repeat}`}
                selected={repeat !== 'off'}
                color={
                  repeat !== 'off'
                    ? COLORS.primary
                    : COLORS.textSecondary
                }
                onPress={cycleRepeat}
              />

              {repeat === 'one' ? (
                <Text style={styles.one}>
                  1
                </Text>
              ) : null}
            </View>
          </View>

          {/* PLAYBACK STATUS */}

          <View style={styles.statusCard}>
            <View style={styles.statusRow}>
              <Ionicons
                name={
                  isPlaying
                    ? 'musical-notes'
                    : 'pause-circle-outline'
                }
                size={20}
                color="#9562C7"
              />

              <Text style={styles.statusText}>
                {isLoading
                  ? 'Loading your music...'
                  : error
                  ? 'Unable to play'
                  : isPlaying
                  ? 'Enjoy your music'
                  : 'Music paused'}
              </Text>
            </View>

            <Text style={styles.statusSubtitle}>
              A little music for your soul ♡
            </Text>
          </View>
        </ScrollView>
      </LinearGradient>

      <AddToPlaylistSheet
        songId={song.id}
        visible={sheet}
        onClose={() => setSheet(false)}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },

  content: {
    flexGrow: 1,
    padding: 20,
    paddingBottom: 30,
    gap: 22,
  },

  flex: {
    flex: 1,
  },

  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },

  headerButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },

  headerCenter: {
    alignItems: 'center',
    gap: 5,
  },

  brand: {
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 2,
    color: '#9562C7',
  },

  headerTitle: {
    fontSize: 17,
    fontWeight: '800',
    color: '#493653',
  },

  artworkContainer: {
    alignItems: 'center',
    marginTop: 8,
  },

  artworkFrame: {
    padding: 14,
    borderRadius: 30,
    shadowColor: '#9562C7',
    shadowOffset: {
      width: 0,
      height: 10,
    },
    shadowOpacity: 0.2,
    shadowRadius: 18,
    elevation: 5,
  },

  cover: {
    borderRadius: 22,
    backgroundColor: '#E5D2FA',
  },

  sparkle: {
    position: 'absolute',
    top: 0,
    right: 5,
    fontSize: 34,
    color: '#FFFFFF',
  },

  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },

  title: {
    color: COLORS.text,
    fontSize: 27,
    fontWeight: '900',
    letterSpacing: -0.7,
  },

  artist: {
    color: COLORS.textSecondary,
    fontSize: 16,
    marginTop: 5,
  },

  album: {
    color: COLORS.textSecondary,
    fontSize: 12,
    marginTop: 4,
  },

  favoriteButton: {
    width: 46,
    height: 46,
    borderRadius: 23,
    backgroundColor: '#FFE1ED',
    alignItems: 'center',
    justifyContent: 'center',
  },

  addButton: {
    width: 46,
    height: 46,
    borderRadius: 23,
    backgroundColor: '#E5D2FA',
    alignItems: 'center',
    justifyContent: 'center',
  },

  tags: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },

  tag: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 13,
    paddingVertical: 8,
    borderRadius: 20,
    gap: 6,
  },

  genreTag: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 13,
    paddingVertical: 8,
    backgroundColor: '#E5D2FA',
    borderRadius: 20,
    gap: 6,
  },

  tagText: {
    color: '#493653',
    fontSize: 12,
    fontWeight: '700',
  },

  progressCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 12,
  },

  controls: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },

  play: {
    width: 80,
    height: 80,
    borderRadius: 40,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#9562C7',
    shadowOffset: {
      width: 0,
      height: 5,
    },
    shadowOpacity: 0.2,
    shadowRadius: 10,
    elevation: 4,
  },

  one: {
    position: 'absolute',
    top: 4,
    right: 4,
    color: COLORS.primary,
    fontSize: 11,
    fontWeight: '900',
  },

  statusCard: {
    backgroundColor: '#F0E5FA',
    padding: 18,
    borderRadius: 22,
    alignItems: 'center',
    gap: 8,
  },

  statusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },

  statusText: {
    color: '#7651A6',
    fontSize: 14,
    fontWeight: '800',
  },

  statusSubtitle: {
    color: '#806E89',
    fontSize: 12,
  },

  error: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#FFE0E8',
    padding: 12,
    borderRadius: 14,
  },

  errorText: {
    flex: 1,
    color: COLORS.error,
  },
});