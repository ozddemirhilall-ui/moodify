import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useState } from 'react';

import {
  Image,
  Linking,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import AddToPlaylistSheet from './AddToPlaylistSheet';

import { COLORS } from '../constants/theme';
import { useMusicStore } from '../store/useMusicStore';
import { useLibraryStore } from '../store/useLibraryStore';

export default function OnlineSongCard({
  song,
  onPlay,
  isPlaying = false,
}) {
  const [sheet, setSheet] = useState(false);

  const saveOnlineSong = useMusicStore(
    (s) => s.saveOnlineSong
  );

  const isFavorite = useLibraryStore(
    (s) => s.favorites.includes(song.id)
  );

  const toggleFavorite = useLibraryStore(
    (s) => s.toggleFavorite
  );

  function favorite() {
    saveOnlineSong(song);
    toggleFavorite(song.id);
  }

  function addToPlaylist() {
    saveOnlineSong(song);
    setSheet(true);
  }

  function openDetails() {
    saveOnlineSong(song);

    router.push({
      pathname: '/song/[id]',
      params: { id: song.id },
    });
  }

  return (
    <View style={styles.card}>
      <View style={styles.row}>
        <Pressable
          style={styles.main}
          onPress={openDetails}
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
              style={styles.artist}
              numberOfLines={1}
            >
              {song.artist}
            </Text>

            <View style={styles.badge}>
              <Ionicons
                name="globe-outline"
                size={12}
                color="#7651A6"
              />

              <Text style={styles.badgeText}>
                Online preview
              </Text>
            </View>
          </View>
        </Pressable>

        <Pressable
          style={styles.playButton}
          onPress={onPlay}
          accessibilityLabel={
            isPlaying ? 'Pause preview' : 'Play preview'
          }
        >
          <Ionicons
            name={isPlaying ? 'pause' : 'play'}
            size={23}
            color="#7651A6"
          />
        </Pressable>
      </View>

      <View style={styles.actions}>
        <Pressable
          style={styles.action}
          onPress={favorite}
        >
          <Ionicons
            name={
              isFavorite ? 'heart' : 'heart-outline'
            }
            size={20}
            color="#C16BA0"
          />

          <Text style={styles.actionText}>
            {isFavorite ? 'Liked' : 'Like'}
          </Text>
        </Pressable>

        <Pressable
          style={styles.action}
          onPress={addToPlaylist}
        >
          <Ionicons
            name="add-circle-outline"
            size={20}
            color="#7651A6"
          />

          <Text style={styles.actionText}>
            Playlist
          </Text>
        </Pressable>

        {song.trackUrl ? (
          <Pressable
            style={styles.action}
            onPress={() =>
              Linking.openURL(song.trackUrl)
                .catch(() => {})
            }
          >
            <Ionicons
              name="open-outline"
              size={18}
              color="#7651A6"
            />

            <Text style={styles.actionText}>
              iTunes
            </Text>
          </Pressable>
        ) : null}
      </View>

      <AddToPlaylistSheet
        songId={song.id}
        visible={sheet}
        onClose={() => setSheet(false)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#FFFFFF',
    marginHorizontal: 16,
    marginBottom: 12,
    padding: 12,
    borderRadius: 22,
    borderWidth: 1,
    borderColor: COLORS.border,
  },

  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },

  main: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },

  cover: {
    width: 68,
    height: 68,
    borderRadius: 16,
    backgroundColor: '#E5D2FA',
  },

  info: {
    flex: 1,
    gap: 5,
  },

  title: {
    color: COLORS.text,
    fontSize: 15,
    fontWeight: '800',
  },

  artist: {
    color: COLORS.textSecondary,
    fontSize: 12,
  },

  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    backgroundColor: '#EDE1FF',
    paddingHorizontal: 8,
    paddingVertical: 5,
    borderRadius: 12,
    gap: 4,
  },

  badgeText: {
    color: '#7651A6',
    fontSize: 10,
    fontWeight: '700',
  },

  playButton: {
    width: 46,
    height: 46,
    borderRadius: 23,
    backgroundColor: '#E5D2FA',
    alignItems: 'center',
    justifyContent: 'center',
  },

  actions: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    marginTop: 12,
    paddingTop: 10,
  },

  action: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    minHeight: 36,
  },

  actionText: {
    color: COLORS.textSecondary,
    fontSize: 12,
    fontWeight: '600',
  },
});