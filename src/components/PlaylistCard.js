import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';

import {
  Image,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import { COLORS } from '../constants/theme';
import { getSong } from '../store/useMusicStore';
import { plural } from '../utils/format';

const PALETTES = [
  ['#FFC8DD', '#FFD6A5'],
  ['#CDB4F6', '#FFC8DD'],
  ['#BDE8D5', '#DDF5E8'],
  ['#BDE0FE', '#E5D2FA'],
  ['#FFD6A5', '#FFF0B3'],
];

function getPalette(id) {
  const value = String(id || '')
    .split('')
    .reduce(
      (total, char) => total + char.charCodeAt(0),
      0
    );

  return PALETTES[value % PALETTES.length];
}

export function PlaylistCover({
  playlist,
  size = 64,
}) {
  const songs = playlist.songIds
    .map((id) => getSong(id))
    .filter(Boolean)
    .slice(0, 4);

  const palette = getPalette(playlist.id);

  const dimensions = {
    width: size,
    height: size,
  };

  if (songs.length >= 4) {
    return (
      <View style={[styles.collage, dimensions]}>
        {songs.map((song) => (
          <Image
            key={song.id}
            source={song.cover}
            style={styles.collageImage}
          />
        ))}
      </View>
    );
  }

  if (songs.length > 0) {
    return (
      <Image
        source={songs[0].cover}
        style={[styles.cover, dimensions]}
      />
    );
  }

  return (
    <LinearGradient
      colors={palette}
      style={[styles.placeholder, dimensions]}
    >
      <Ionicons
        name="musical-notes"
size={typeof size === 'number' ? size / 2.5 : 42}        color="#7651A6"
      />
    </LinearGradient>
  );
}

export default function PlaylistCard({
  playlist,
  grid = false,
}) {
  function openPlaylist() {
    router.push({
      pathname: '/playlist/[id]',
      params: {
        id: playlist.id,
      },
    });
  }

  if (grid) {
    return (
      <Pressable
        style={styles.gridCard}
        onPress={openPlaylist}
        accessibilityRole="button"
      >
        <View style={styles.gridArtwork}>
          <PlaylistCover
            playlist={playlist}
            size="100%"
          />

          <View style={styles.playIcon}>
            <Ionicons
              name="chevron-forward"
              size={20}
              color="#7651A6"
            />
          </View>
        </View>

        <View style={styles.gridInfo}>
          <Text
            style={styles.name}
            numberOfLines={1}
          >
            {playlist.name}
          </Text>

          <Text style={styles.sub}>
            {plural(
              playlist.songIds.length,
              'song'
            )}
          </Text>

          {playlist.description ? (
            <Text
              style={styles.description}
              numberOfLines={1}
            >
              {playlist.description}
            </Text>
          ) : null}
        </View>
      </Pressable>
    );
  }

  return (
    <Pressable
      style={styles.card}
      onPress={openPlaylist}
      accessibilityRole="button"
    >
      <PlaylistCover playlist={playlist} />

      <View style={styles.texts}>
        <Text
          style={styles.name}
          numberOfLines={1}
        >
          {playlist.name}
        </Text>

        <Text style={styles.sub}>
          {plural(
            playlist.songIds.length,
            'song'
          )}
        </Text>
      </View>

      <Ionicons
        name="chevron-forward"
        size={20}
        color="#9562C7"
      />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 10,
    marginHorizontal: 16,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: COLORS.border,
  },

  cover: {
    borderRadius: 16,
    backgroundColor: '#E5D2FA',
  },

  collage: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    overflow: 'hidden',
    borderRadius: 16,
  },

  collageImage: {
    width: '50%',
    height: '50%',
  },

  placeholder: {
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 16,
  },

  texts: {
    flex: 1,
  },

  name: {
    color: COLORS.text,
    fontSize: 16,
    fontWeight: '800',
  },

  sub: {
    color: COLORS.textSecondary,
    fontSize: 12,
    marginTop: 5,
  },

  description: {
    color: COLORS.textSecondary,
    fontSize: 11,
    marginTop: 4,
  },

  gridCard: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    padding: 9,
    borderRadius: 22,
    borderWidth: 1,
    borderColor: COLORS.border,
  },

  gridArtwork: {
    width: '100%',
    aspectRatio: 1,
    overflow: 'hidden',
    borderRadius: 16,
    backgroundColor: '#E5D2FA',
  },

  gridInfo: {
    paddingHorizontal: 3,
    paddingVertical: 10,
  },

  playIcon: {
    position: 'absolute',
    right: 8,
    bottom: 8,
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
});