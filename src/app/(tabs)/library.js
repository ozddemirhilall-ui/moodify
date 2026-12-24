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

import EmptyState from '../../components/EmptyState';
import PlaylistCard from '../../components/PlaylistCard';
import Screen from '../../components/Screen';
import SectionHeader from '../../components/SectionHeader';
import SongRow from '../../components/SongRow';

import { COLORS } from '../../constants/theme';

import {
  recentSongIds,
  useLibraryStore,
} from '../../store/useLibraryStore';

import { useMusicStore } from '../../store/useMusicStore';

export default function LibraryScreen() {
  const songs = useMusicStore((s) => s.songs);

  const playlists = useLibraryStore(
    (s) => s.playlists
  );

  const favorites = useLibraryStore(
    (s) => s.favorites
  );

  const history = useLibraryStore(
    (s) => s.history
  );

  const [query, setQuery] = useState('');

  const recent = recentSongIds(history)
    .slice(0, 5)
    .map((id) =>
      songs.find((song) => song.id === id)
    )
    .filter(Boolean);

  const queue = recent.map((song) => song.id);

  const filteredPlaylists = playlists.filter(
    (playlist) =>
      playlist.name
        .toLowerCase()
        .includes(query.trim().toLowerCase()) ||
      (playlist.description || '')
        .toLowerCase()
        .includes(query.trim().toLowerCase())
  );

  function createPlaylist() {
    router.push('/playlist/create');
  }

  function openFavorites() {
    router.push('/favorites');
  }

  return (
    <Screen>
      <FlatList
        data={filteredPlaylists}
        keyExtractor={(item) => item.id}
        numColumns={2}
        columnWrapperStyle={styles.gridRow}
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"

        renderItem={({ item }) => (
          <View style={styles.gridItem}>
            <PlaylistCard
              playlist={item}
              grid
            />
          </View>
        )}

        ListHeaderComponent={
          <>
            {/* HEADER */}

            <View style={styles.header}>
              <View style={styles.flex}>
                <Text style={styles.heading}>
                  Your Library ♡
                </Text>

                <Text style={styles.subtitle}>
                  Your music, your little world.
                </Text>
              </View>

              <Pressable
                style={styles.addButton}
                onPress={createPlaylist}
                accessibilityLabel="Create playlist"
              >
                <Ionicons
                  name="add"
                  size={29}
                  color="#493653"
                />
              </Pressable>
            </View>

            {/* LIBRARY STATISTICS */}

            <View style={styles.statsRow}>
              <Pressable
                style={styles.statWrapper}
                onPress={openFavorites}
              >
                <LinearGradient
                  colors={[
                    '#FFC8DD',
                    '#FFE5F0',
                  ]}
                  style={styles.statCard}
                >
                  <Ionicons
                    name="heart"
                    size={30}
                    color="#C16BA0"
                  />

                  <Text style={styles.statNumber}>
                    {favorites.length}
                  </Text>

                  <Text style={styles.statLabel}>
                    Favorite Songs
                  </Text>

                  <Ionicons
                    name="arrow-forward"
                    size={18}
                    color="#A84D78"
                    style={styles.statArrow}
                  />
                </LinearGradient>
              </Pressable>

              <Pressable
                style={styles.statWrapper}
                onPress={createPlaylist}
              >
                <LinearGradient
                  colors={[
                    '#CDB4F6',
                    '#EDE1FF',
                  ]}
                  style={styles.statCard}
                >
                  <Ionicons
                    name="library"
                    size={30}
                    color="#7651A6"
                  />

                  <Text style={styles.statNumber}>
                    {playlists.length}
                  </Text>

                  <Text style={styles.statLabel}>
                    My Playlists
                  </Text>

                  <Ionicons
                    name="add-circle-outline"
                    size={20}
                    color="#7651A6"
                    style={styles.statArrow}
                  />
                </LinearGradient>
              </Pressable>
            </View>

            {/* PLAYLIST SEARCH */}

            <View style={styles.search}>
              <Ionicons
                name="search-outline"
                size={21}
                color="#9562C7"
              />

              <TextInput
                value={query}
                onChangeText={setQuery}
                placeholder="Search your playlists"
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

            <SectionHeader
              title="My Playlists"
              actionTitle="+ New playlist"
              onAction={createPlaylist}
            />
          </>
        }

        ListEmptyComponent={
          <EmptyState
            title={
              query
                ? 'No playlists found'
                : 'Your collection starts here'
            }
            message={
              query
                ? 'Try a different playlist name.'
                : 'Create a playlist for every mood and moment.'
            }
            actionTitle={
              query
                ? 'Clear search'
                : 'Create playlist'
            }
            onAction={
              query
                ? () => setQuery('')
                : createPlaylist
            }
          />
        }

        ListFooterComponent={
          <>
            {/* CREATE PLAYLIST CARD */}

            <Pressable
              style={styles.createCard}
              onPress={createPlaylist}
            >
              <View style={styles.createIcon}>
                <Ionicons
                  name="add"
                  size={29}
                  color="#7651A6"
                />
              </View>

              <View style={styles.flex}>
                <Text style={styles.createTitle}>
                  Create a new playlist
                </Text>

                <Text style={styles.createSubtitle}>
                  Make a soundtrack for your mood.
                </Text>
              </View>

              <Ionicons
                name="chevron-forward"
                size={22}
                color="#9562C7"
              />
            </Pressable>

            {/* RECENTLY PLAYED */}

            <SectionHeader
              title="Recently Played"
            />

            {recent.length > 0 ? (
              recent.map((song) => (
                <SongRow
                  key={song.id}
                  song={song}
                  queue={queue}
                />
              ))
            ) : (
              <View style={styles.emptyHistory}>
                <Ionicons
                  name="time-outline"
                  size={32}
                  color="#9562C7"
                />

                <Text style={styles.hint}>
                  Your listening history will
                  appear here.
                </Text>
              </View>
            )}

            <Text style={styles.footer}>
              Made for your moods ♡
            </Text>
          </>
        }
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },

  content: {
    paddingBottom: 30,
  },

  header: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 20,
    gap: 10,
  },

  heading: {
    color: COLORS.text,
    fontSize: 30,
    fontWeight: '900',
    letterSpacing: -1,
  },

  subtitle: {
    color: COLORS.textSecondary,
    fontSize: 13,
    marginTop: 6,
  },

  addButton: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#CDB4F6',
    alignItems: 'center',
    justifyContent: 'center',
  },

  statsRow: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    gap: 12,
    marginBottom: 20,
  },

  statWrapper: {
    flex: 1,
  },

  statCard: {
    minHeight: 150,
    padding: 16,
    borderRadius: 24,
    gap: 9,
  },

  statNumber: {
    color: '#493653',
    fontSize: 34,
    fontWeight: '900',
  },

  statLabel: {
    color: '#493653',
    fontSize: 13,
    fontWeight: '700',
  },

  statArrow: {
    position: 'absolute',
    right: 13,
    top: 18,
  },

  search: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: '#FFFFFF',
    marginHorizontal: 16,
    marginBottom: 12,
    paddingHorizontal: 16,
    borderRadius: 30,
    borderWidth: 1,
    borderColor: COLORS.border,
  },

  input: {
    flex: 1,
    minHeight: 48,
    color: COLORS.text,
    fontSize: 14,
  },

  gridRow: {
    paddingHorizontal: 16,
    gap: 12,
    marginBottom: 12,
  },

  gridItem: {
    flex: 1,
    maxWidth: '50%',
  },

  createCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: '#EDE1FF',
    borderRadius: 22,
    marginHorizontal: 16,
    marginVertical: 16,
    padding: 16,
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: '#CDB4F6',
  },

  createIcon: {
    width: 46,
    height: 46,
    borderRadius: 23,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },

  createTitle: {
    color: '#493653',
    fontSize: 15,
    fontWeight: '800',
  },

  createSubtitle: {
    color: '#806E89',
    fontSize: 11,
    marginTop: 5,
  },

  emptyHistory: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 24,
    marginHorizontal: 16,
    alignItems: 'center',
    gap: 12,
  },

  hint: {
    color: COLORS.textSecondary,
    textAlign: 'center',
    fontSize: 13,
  },

  footer: {
    textAlign: 'center',
    color: '#9562C7',
    fontSize: 12,
    paddingVertical: 24,
  },
});