import { router } from 'expo-router';

import {
  Image,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import { COLORS } from '../constants/theme';
import { usePlayerStore } from '../store/usePlayerStore';
import { formatTime } from '../utils/format';

import IconButton from './IconButton';

export default function SongRow({
  song,
  queue,
  right,
}) {
  const isCurrent = usePlayerStore(
    (s) => s.currentId === song.id
  );

  const isPlaying = usePlayerStore(
    (s) => s.currentId === song.id && s.isPlaying
  );

  function play() {
    const {
      playSong,
      toggle,
    } = usePlayerStore.getState();

    if (isCurrent) {
      toggle();
    } else {
      playSong(song.id, queue);
    }
  }

  function openDetails() {
    router.push({
      pathname: '/song/[id]',
      params: {
        id: song.id,
      },
    });
  }

  return (
    <View
      style={[
        styles.row,
        isCurrent && styles.activeRow,
      ]}
    >
      <Pressable
        style={styles.main}
        accessibilityRole="button"
        onPress={openDetails}
      >
        <Image
          source={song.cover}
          style={styles.cover}
        />

        <View style={styles.texts}>
          <Text
            style={[
              styles.title,
              isCurrent && styles.current,
            ]}
            numberOfLines={1}
          >
            {song.title}
          </Text>

          <Text
            style={styles.artist}
            numberOfLines={1}
          >
            {song.artist} • {formatTime(song.duration)}
          </Text>

          {isCurrent ? (
            <Text style={styles.status}>
              {isPlaying ? '♫ Now playing' : 'Paused'}
            </Text>
          ) : (
            <Text
              style={styles.mood}
              numberOfLines={1}
            >
              {song.mood} · {song.genre}
            </Text>
          )}
        </View>
      </Pressable>

      <View style={styles.playCircle}>
        <IconButton
          name={isPlaying ? 'pause' : 'play'}
          label={
            `${isPlaying ? 'Pause' : 'Play'} ${song.title}`
          }
          size={23}
          color="#7651A6"
          onPress={play}
        />
      </View>

      {right}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: 16,
    marginBottom: 9,
    padding: 10,
    gap: 5,
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    borderWidth: 1,
    borderColor: COLORS.border,
  },

  activeRow: {
    backgroundColor: '#EDE1FF',
    borderColor: '#CDB4F6',
  },

  main: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },

  cover: {
    width: 58,
    height: 58,
    borderRadius: 13,
    backgroundColor: '#E5D2FA',
  },

  texts: {
    flex: 1,
    gap: 4,
  },

  title: {
    color: COLORS.text,
    fontSize: 15,
    fontWeight: '800',
  },

  current: {
    color: '#7651A6',
  },

  artist: {
    color: COLORS.textSecondary,
    fontSize: 11,
  },

  mood: {
    color: '#9562C7',
    fontSize: 10,
  },

  status: {
    color: '#7651A6',
    fontSize: 11,
    fontWeight: '700',
  },

  playCircle: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#E5D2FA',
    alignItems: 'center',
    justifyContent: 'center',
  },
});