import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';

import {
  ActivityIndicator,
  Image,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import { COLORS, MAX_WIDTH } from '../constants/theme';
import { useSong } from '../store/useMusicStore';
import { usePlayerStore } from '../store/usePlayerStore';
import { useLibraryStore } from '../store/useLibraryStore';

export default function MiniPlayer() {
  const currentId = usePlayerStore((s) => s.currentId);
  const isPlaying = usePlayerStore((s) => s.isPlaying);
  const isLoading = usePlayerStore((s) => s.isLoading);
  const error = usePlayerStore((s) => s.error);

  const progress = usePlayerStore((s) =>
    s.duration ? s.position / s.duration : 0
  );

  const song = useSong(currentId);

  const isFavorite = useLibraryStore(
    (s) => s.favorites.includes(currentId)
  );

  const toggleFavorite = useLibraryStore(
    (s) => s.toggleFavorite
  );

  if (!song) return null;

  return (
    <View style={styles.wrapper}>
      <LinearGradient
        colors={['#EDE1FF', '#FFE1ED']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.container}
      >
        <View style={styles.row}>

          {/* ALBUM COVER AND SONG INFO */}

          <Pressable
            style={styles.main}
            onPress={() => router.push('/player')}
            accessibilityLabel="Open now playing"
          >
            <Image
              source={song.cover}
              style={styles.cover}
            />

            <View style={styles.info}>
              <Text
                style={styles.title}
                numberOfLines={1}
              >
                {song.title}
              </Text>

              <Text
                style={[
                  styles.artist,
                  error && { color: COLORS.error },
                ]}
                numberOfLines={1}
              >
                {error || song.artist}
              </Text>

              <Text style={styles.status}>
                {isPlaying ? 'Now playing' : 'Paused'}
              </Text>
            </View>
          </Pressable>

          {/* FAVORITE BUTTON */}

          <Pressable
            style={styles.iconButton}
            onPress={() => toggleFavorite(song.id)}
            accessibilityLabel={
              isFavorite
                ? 'Remove from favorites'
                : 'Add to favorites'
            }
          >
            <Ionicons
              name={
                isFavorite ? 'heart' : 'heart-outline'
              }
              size={22}
              color="#C16BA0"
            />
          </Pressable>

          {/* PLAY / PAUSE */}

          <Pressable
            style={styles.playButton}
            onPress={() =>
              usePlayerStore.getState().toggle()
            }
            accessibilityLabel={
              isPlaying ? 'Pause' : 'Play'
            }
          >
            {isLoading ? (
              <ActivityIndicator color="#7651A6" />
            ) : (
              <Ionicons
                name={
                  error
                    ? 'refresh'
                    : isPlaying
                    ? 'pause'
                    : 'play'
                }
                size={23}
                color="#7651A6"
              />
            )}
          </Pressable>

          {/* NEXT SONG */}

          <Pressable
            style={styles.iconButton}
            onPress={() =>
              usePlayerStore.getState().next()
            }
            accessibilityLabel="Next song"
          >
            <Ionicons
              name="play-skip-forward"
              size={20}
              color="#7651A6"
            />
          </Pressable>
        </View>

        {/* PROGRESS BAR */}

        <View style={styles.track}>
          <View
            style={[
              styles.fill,
              {
                width: `${
                  Math.max(0, Math.min(progress, 1)) * 100
                }%`,
              },
            ]}
          />
        </View>
      </LinearGradient>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    width: '100%',
    maxWidth: MAX_WIDTH,
    alignSelf: 'center',
    paddingHorizontal: 12,
    paddingBottom: 8,
  },

  container: {
    borderRadius: 22,
    padding: 10,
    borderWidth: 1,
    borderColor: '#EADFEB',
    shadowColor: '#9562C7',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.12,
    shadowRadius: 10,
    elevation: 3,
  },

  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },

  main: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },

  cover: {
    width: 52,
    height: 52,
    borderRadius: 13,
    backgroundColor: '#CDB4F6',
  },

  info: {
    flex: 1,
    gap: 3,
  },

  title: {
    color: '#493653',
    fontSize: 14,
    fontWeight: '800',
  },

  artist: {
    color: '#806E89',
    fontSize: 11,
  },

  status: {
    color: '#9562C7',
    fontSize: 10,
    fontWeight: '600',
  },

  iconButton: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },

  playButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },

  track: {
    height: 4,
    backgroundColor: '#DAC8ED',
    borderRadius: 10,
    marginTop: 10,
    overflow: 'hidden',
  },

  fill: {
    height: 4,
    backgroundColor: '#9562C7',
    borderRadius: 10,
  },
});