import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { useState } from 'react';

import {
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

import EmptyState from '../components/EmptyState';
import IconButton from '../components/IconButton';
import Screen from '../components/Screen';
import SongRow from '../components/SongRow';

import { COLORS } from '../constants/theme';
import { useLibraryStore } from '../store/useLibraryStore';
import { useMusicStore } from '../store/useMusicStore';
import { usePlayerStore } from '../store/usePlayerStore';

export default function FavoritesScreen() {
  const favorites = useLibraryStore(
    (s) => s.favorites
  );

  const toggleFavorite = useLibraryStore(
    (s) => s.toggleFavorite
  );

  const songs = useMusicStore((s) => s.songs);

  const [query, setQuery] = useState('');

  const tracks = favorites
    .map((id) =>
      songs.find((song) => song.id === id)
    )
    .filter(Boolean);

  const filteredTracks = tracks.filter((song) =>
    [song.title, song.artist, song.album].some(
      (value) =>
        (value || '')
          .toLowerCase()
          .includes(query.trim().toLowerCase())
    )
  );

  const queue = filteredTracks.map(
    (song) => song.id
  );

  function playAll() {
    if (tracks.length === 0) return;

    usePlayerStore.getState().playSong(
      tracks[0].id,
      tracks.map((song) => song.id)
    );
  }

  return (
    <Screen back title="Favorite Songs" miniPlayer>
      <FlatList
        data={filteredTracks}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"

        ListHeaderComponent={
          <>
            <LinearGradient
              colors={['#FFC8DD', '#FFE5F0', '#E5D2FA']}
              style={styles.hero}
            >
              <View style={styles.heartBox}>
                <Ionicons
                  name="heart"
                  size={48}
                  color="#C16BA0"
                />
              </View>

              <Text style={styles.title}>
                Liked Songs
              </Text>

              <Text style={styles.subtitle}>
                {tracks.length}{' '}
                {tracks.length === 1 ? 'song' : 'songs'}
                {' '}you love ♡
              </Text>

              <Pressable
                style={[
                  styles.playButton,
                  !tracks.length && { opacity: 0.5 },
                ]}
                disabled={!tracks.length}
                onPress={playAll}
              >
                <Ionicons
                  name="play"
                  size={20}
                  color="#7651A6"
                />

                <Text style={styles.playText}>
                  Play all
                </Text>
              </Pressable>
            </LinearGradient>

            <View style={styles.search}>
              <Ionicons
                name="search-outline"
                size={22}
                color="#9562C7"
              />

              <TextInput
                value={query}
                onChangeText={setQuery}
                placeholder="Search your favorites"
                placeholderTextColor={
                  COLORS.textSecondary
                }
                style={styles.input}
              />

              {query ? (
                <Pressable
                  onPress={() => setQuery('')}
                >
                  <Ionicons
                    name="close-circle"
                    size={21}
                    color={COLORS.textSecondary}
                  />
                </Pressable>
              ) : null}
            </View>

            <Text style={styles.count}>
              {filteredTracks.length} results
            </Text>
          </>
        }

        renderItem={({ item }) => (
          <SongRow
            song={item}
            queue={queue}
            right={
              <IconButton
                name="heart"
                label={`Remove ${item.title} from favorites`}
                color="#C16BA0"
                onPress={() =>
                  toggleFavorite(item.id)
                }
              />
            }
          />
        )}

        ListEmptyComponent={
          <EmptyState
            icon="heart-outline"
            title={
              query
                ? 'No matching songs'
                : 'No favorites yet'
            }
            message={
              query
                ? 'Try another search.'
                : 'Tap the heart on a song to save it here.'
            }
            actionTitle={
              query
                ? 'Clear search'
                : 'Explore music'
            }
            onAction={
              query
                ? () => setQuery('')
                : () => router.push('/explore')
            }
          />
        }

        ListFooterComponent={
          <Text style={styles.footer}>
            Keep the songs that make you feel ♡
          </Text>
        }
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: {
    paddingBottom: 24,
  },

  hero: {
    margin: 16,
    padding: 24,
    borderRadius: 30,
    alignItems: 'center',
    gap: 12,
  },

  heartBox: {
    width: 94,
    height: 94,
    borderRadius: 28,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },

  title: {
    fontSize: 30,
    fontWeight: '900',
    color: '#493653',
  },

  subtitle: {
    fontSize: 14,
    color: '#806E89',
  },

  playButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 25,
    paddingVertical: 13,
    borderRadius: 30,
    gap: 8,
  },

  playText: {
    color: '#7651A6',
    fontSize: 14,
    fontWeight: '800',
  },

  search: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: '#FFFFFF',
    marginHorizontal: 16,
    paddingHorizontal: 14,
    borderRadius: 25,
    borderWidth: 1,
    borderColor: COLORS.border,
  },

  input: {
    flex: 1,
    minHeight: 48,
    color: COLORS.text,
    fontSize: 14,
  },

  count: {
    color: COLORS.textSecondary,
    fontSize: 13,
    margin: 18,
  },

  footer: {
    color: '#9562C7',
    textAlign: 'center',
    fontSize: 12,
    padding: 24,
  },
});