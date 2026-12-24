import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';

import {
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

import ConfirmDialog from '../../components/ConfirmDialog';
import EmptyState from '../../components/EmptyState';
import IconButton from '../../components/IconButton';
import { PlaylistCover } from '../../components/PlaylistCard';
import Screen from '../../components/Screen';
import SectionHeader from '../../components/SectionHeader';
import SongRow from '../../components/SongRow';

import { COLORS } from '../../constants/theme';
import { useLibraryStore } from '../../store/useLibraryStore';
import { useMusicStore } from '../../store/useMusicStore';
import { usePlayerStore } from '../../store/usePlayerStore';

import { plural } from '../../utils/format';
import { goBack } from '../../utils/navigation';

export default function PlaylistDetailsScreen() {
  const { id } = useLocalSearchParams();

  const playlist = useLibraryStore(
    (s) => s.playlists.find((p) => p.id === id)
  );

  const deletePlaylist = useLibraryStore(
    (s) => s.deletePlaylist
  );

  const removeFromPlaylist = useLibraryStore(
    (s) => s.removeFromPlaylist
  );

  const songs = useMusicStore((s) => s.songs);

  const [confirm, setConfirm] = useState(false);
  const [query, setQuery] = useState('');

  if (!playlist) {
    return (
      <Screen back title="Playlist">
        <EmptyState
          icon="alert-circle-outline"
          title="Playlist not found"
          message="It may have been deleted."
          actionTitle="Go back"
          onAction={goBack}
        />
      </Screen>
    );
  }

  const tracks = playlist.songIds
    .map((songId) =>
      songs.find((song) => song.id === songId)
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
    if (!tracks.length) return;

    usePlayerStore.getState().playSong(
      tracks[0].id,
      tracks.map((song) => song.id)
    );
  }

  function editPlaylist() {
    router.push({
      pathname: '/playlist/edit/[id]',
      params: {
        id: playlist.id,
      },
    });
  }

  function remove() {
    setConfirm(false);
    goBack();
    deletePlaylist(playlist.id);
  }

  function findSongs() {
    router.push('/explore');
  }

  return (
    <Screen back title="Playlist" miniPlayer>
      <FlatList
        data={filteredTracks}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"

        ListHeaderComponent={
          <>

            {/* PLAYLIST HERO */}

            <LinearGradient
              colors={[
                '#E5D2FA',
                '#FFC8DD',
                '#FFE5F0',
              ]}
              style={styles.hero}
            >
              <View style={styles.artwork}>
                <PlaylistCover
                  playlist={playlist}
                  size={170}
                />
              </View>

              <Text style={styles.smallLabel}>
                YOUR PERSONAL MIX
              </Text>

              <Text style={styles.name}>
                {playlist.name}
              </Text>

              {playlist.description ? (
                <Text style={styles.description}>
                  {playlist.description}
                </Text>
              ) : null}

              <View style={styles.countBadge}>
                <Ionicons
                  name="musical-notes-outline"
                  size={16}
                  color="#7651A6"
                />

                <Text style={styles.countText}>
                  {plural(tracks.length, 'song')}
                </Text>
              </View>

              {/* PLAY, EDIT, DELETE */}

              <View style={styles.actions}>
                <Pressable
                  style={[
                    styles.playButton,
                    !tracks.length && {
                      opacity: 0.5,
                    },
                  ]}
                  disabled={!tracks.length}
                  onPress={playAll}
                >
                  <Ionicons
                    name="play"
                    size={22}
                    color="#7651A6"
                  />

                  <Text style={styles.playText}>
                    Play all
                  </Text>
                </Pressable>

                <Pressable
                  style={styles.editButton}
                  onPress={editPlaylist}
                  accessibilityLabel="Edit playlist"
                >
                  <Ionicons
                    name="create-outline"
                    size={24}
                    color="#7651A6"
                  />
                </Pressable>

                <Pressable
                  style={styles.deleteButton}
                  onPress={() => setConfirm(true)}
                  accessibilityLabel="Delete playlist"
                >
                  <Ionicons
                    name="trash-outline"
                    size={23}
                    color={COLORS.error}
                  />
                </Pressable>
              </View>
            </LinearGradient>

            {/* SEARCH BAR */}

            <View style={styles.search}>
              <Ionicons
                name="search-outline"
                size={21}
                color="#9562C7"
              />

              <TextInput
                value={query}
                onChangeText={setQuery}
                placeholder="Search in this playlist"
                placeholderTextColor={
                  COLORS.textSecondary
                }
                style={styles.input}
              />

              {query ? (
                <Pressable
                  onPress={() => setQuery('')}
                  accessibilityLabel="Clear search"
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
              title="Your Tracks"
              actionTitle="+ Add songs"
              onAction={findSongs}
            />

            <Text style={styles.resultCount}>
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
                name="remove-circle-outline"
                label={
                  `Remove ${item.title} from playlist`
                }
                color={COLORS.textSecondary}
                onPress={() =>
                  removeFromPlaylist(
                    playlist.id,
                    item.id
                  )
                }
              />
            }
          />
        )}

        ListEmptyComponent={
          <EmptyState
            icon="musical-notes-outline"
            title={
              query
                ? 'No matching songs'
                : 'This playlist is empty'
            }
            message={
              query
                ? 'Try another song or artist.'
                : 'Open a song and tap Add to playlist.'
            }
            actionTitle={
              query
                ? 'Clear search'
                : 'Find songs'
            }
            onAction={
              query
                ? () => setQuery('')
                : findSongs
            }
          />
        }

        ListFooterComponent={
          <View style={styles.footerCard}>
            <Ionicons
              name="heart-outline"
              size={23}
              color="#C16BA0"
            />

            <Text style={styles.footerText}>
              A little collection of your feelings ♡
            </Text>
          </View>
        }
      />

      {/* DELETE CONFIRMATION */}

      <ConfirmDialog
        visible={confirm}
        title="Delete playlist?"
        message={
          `“${playlist.name}” will be permanently deleted.`
        }
        confirmTitle="Delete"
        onConfirm={remove}
        onCancel={() => setConfirm(false)}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: {
    paddingBottom: 30,
  },

  hero: {
    margin: 16,
    padding: 24,
    borderRadius: 30,
    alignItems: 'center',
    gap: 12,
  },

  artwork: {
    padding: 10,
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    marginBottom: 8,
  },

  smallLabel: {
    color: '#7651A6',
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 2,
  },

  name: {
    color: COLORS.text,
    fontSize: 29,
    fontWeight: '900',
    textAlign: 'center',
  },

  description: {
    color: COLORS.textSecondary,
    fontSize: 14,
    lineHeight: 21,
    textAlign: 'center',
  },

  countBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 13,
    paddingVertical: 8,
    borderRadius: 20,
  },

  countText: {
    color: '#7651A6',
    fontSize: 12,
    fontWeight: '700',
  },

  actions: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    marginTop: 10,
  },

  playButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 24,
    minHeight: 50,
    borderRadius: 30,
    backgroundColor: '#FFFFFF',
    gap: 8,
  },

  playText: {
    color: '#7651A6',
    fontSize: 15,
    fontWeight: '800',
  },

  editButton: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },

  deleteButton: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: '#FFE5F0',
    alignItems: 'center',
    justifyContent: 'center',
  },

  search: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: '#FFFFFF',
    marginHorizontal: 16,
    paddingHorizontal: 15,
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

  resultCount: {
    color: COLORS.textSecondary,
    fontSize: 12,
    marginHorizontal: 18,
    marginBottom: 12,
  },

  footerCard: {
    backgroundColor: '#FFE5F0',
    margin: 16,
    padding: 20,
    borderRadius: 22,
    alignItems: 'center',
    gap: 8,
  },

  footerText: {
    color: '#A84D78',
    fontSize: 12,
    textAlign: 'center',
  },
});