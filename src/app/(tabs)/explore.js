import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams } from 'expo-router';
import { useState, useRef, useEffect } from 'react';
import { useAudioPlayer, useAudioPlayerStatus } from 'expo-audio';

import {
  ActivityIndicator,
  FlatList,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

import OnlineSongCard from '../../components/OnlineSongCard';
import Chip from '../../components/Chip';
import EmptyState from '../../components/EmptyState';
import Screen from '../../components/Screen';
import SongRow from '../../components/SongRow';

import { GENRES, MOODS } from '../../constants/categories';
import { COLORS } from '../../constants/theme';

import { useMusicStore } from '../../store/useMusicStore';
import { usePlayerStore } from '../../store/usePlayerStore';
import { searchOnlineMusic } from '../../services/musicApi';

function FilterRow({ options, value, onChange }) {
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.filters}
      style={styles.filterRow}
    >
      {options.map((option) => (
        <Chip
          key={option}
          label={option}
          active={value === option}
          onPress={() =>
            onChange(value === option ? null : option)
          }
        />
      ))}
    </ScrollView>
  );
}

export default function ExploreScreen() {
  const allSongs = useMusicStore((s) => s.songs);

  const songs = allSongs.filter(
    (song) => song.source !== 'itunes'
  );

  const params = useLocalSearchParams();

  const [mode, setMode] = useState('offline');
  const [query, setQuery] = useState('');
  const [genre, setGenre] = useState(null);
  const [mood, setMood] = useState(null);

  const [onlineResults, setOnlineResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [searched, setSearched] = useState(false);
  const [previewId, setPreviewId] = useState(null);

  const request = useRef(null);

  const previewPlayer = useAudioPlayer(null);
  const previewStatus = useAudioPlayerStatus(previewPlayer);

  const paramKey = params.genre
    ? `${params.genre}-${params.at}`
    : null;

  const [appliedKey, setAppliedKey] = useState(null);

  useEffect(() => {
    if (paramKey !== appliedKey) {
      setAppliedKey(paramKey);

      if (GENRES.includes(params.genre)) {
        setMode('offline');
        setGenre(params.genre);
        setMood(null);
        setQuery('');
      }
    }
  }, [paramKey, appliedKey, params.genre]);

  useEffect(() => {
    return () => request.current?.abort();
  }, []);

  useEffect(() => {
    if (mode === 'offline') {
      previewPlayer.pause();
      setPreviewId(null);
    }
  }, [mode, previewPlayer]);

  const needle = query.trim().toLowerCase();

  const localResults = songs.filter(
    (song) =>
      (!needle ||
        [song.title, song.artist, song.album].some(
          (value) =>
            (value || '').toLowerCase().includes(needle)
        )) &&
      (!genre || song.genre === genre) &&
      (!mood || song.mood === mood)
  );

  const queue = localResults.map((song) => song.id);

  const results =
    mode === 'online' ? onlineResults : localResults;

  function clear() {
    request.current?.abort();
    previewPlayer.pause();

    setQuery('');
    setGenre(null);
    setMood(null);
    setOnlineResults([]);
    setPreviewId(null);
    setSearched(false);
    setLoading(false);
    setError('');
  }

  function changeMode(nextMode) {
    if (nextMode === mode) return;

    clear();
    setMode(nextMode);
  }

  async function handleSearch() {
    if (!query.trim() || loading) return;

    request.current?.abort();

    const controller = new AbortController();
    request.current = controller;

    previewPlayer.pause();
    setPreviewId(null);

    setLoading(true);
    setError('');
    setSearched(true);
    setOnlineResults([]);

    try {
      const tracks = await searchOnlineMusic(
        query,
        controller.signal
      );

      if (!controller.signal.aborted) {
        setOnlineResults(tracks);
      }
    } catch (err) {
      if (!controller.signal.aborted) {
        setError(
          'Unable to load music. Check your internet connection.'
        );
      }
    } finally {
      if (!controller.signal.aborted) {
        setLoading(false);
      }
    }
  }

  function playPreview(song) {
    try {
      setError('');

      if (
        previewId === song.id &&
        previewStatus.playing
      ) {
        previewPlayer.pause();
        return;
      }

      const localPlayer = usePlayerStore.getState();

      if (localPlayer.isPlaying) {
        localPlayer.toggle();
      }

      if (previewId !== song.id) {
        previewPlayer.replace(song.audio);
        setPreviewId(song.id);
      } else if (
        previewStatus.duration > 0 &&
        previewStatus.currentTime >=
          previewStatus.duration - 0.3
      ) {
        previewPlayer.seekTo(0);
      }

      previewPlayer.play();
    } catch {
      setError('This preview could not be played.');
    }
  }

  // ONLINE SONG CARD

  function renderOnlineSong({ item }) {
    return (
      <OnlineSongCard
        song={item}
        onPlay={() => playPreview(item)}
        isPlaying={
          previewId === item.id &&
          previewStatus.playing
        }
      />
    );
  }

  return (
    <Screen>
      {/* HEADER */}

      <View style={styles.header}>
        <Text style={styles.heading}>
          Discover ✨
        </Text>

        <Text style={styles.subtitle}>
          Find the soundtrack to your life.
        </Text>
      </View>

      {/* OFFLINE AND ONLINE MODES */}

      <View style={styles.modeRow}>
        {['offline', 'online'].map((item) => (
          <Pressable
            key={item}
            onPress={() => changeMode(item)}
            style={[
              styles.modeButton,
              mode === item && styles.activeMode,
            ]}
          >
            <Ionicons
              name={
                item === 'offline'
                  ? 'musical-notes-outline'
                  : 'globe-outline'
              }
              size={18}
              color="#7651A6"
            />

            <Text style={styles.modeText}>
              {item === 'offline'
                ? 'Offline Music'
                : 'Online Music'}
            </Text>
          </Pressable>
        ))}
      </View>

      {/* SEARCH BAR */}

      <View style={styles.searchRow}>
        <View style={styles.search}>
          <Ionicons
            name="search"
            size={21}
            color={COLORS.primary}
          />

          <TextInput
            value={query}
            onChangeText={setQuery}
            placeholder="Song, artist or album"
            placeholderTextColor={COLORS.textSecondary}
            autoCorrect={false}
            returnKeyType="search"
            onSubmitEditing={
              mode === 'online'
                ? handleSearch
                : undefined
            }
            style={styles.input}
          />

          {query ? (
            <Pressable onPress={clear}>
              <Ionicons
                name="close-circle"
                size={20}
                color={COLORS.textSecondary}
              />
            </Pressable>
          ) : null}
        </View>

        {mode === 'online' && (
          <Pressable
            style={[
              styles.searchButton,
              (loading || !query.trim()) && {
                opacity: 0.5,
              },
            ]}
            onPress={handleSearch}
            disabled={loading || !query.trim()}
          >
            <Text style={styles.searchButtonText}>
              Search
            </Text>
          </Pressable>
        )}
      </View>

      {/* FILTERS */}

      {mode === 'offline' ? (
        <>
          <FilterRow
            options={GENRES}
            value={genre}
            onChange={setGenre}
          />

          <FilterRow
            options={MOODS.map((item) => item.name)}
            value={mood}
            onChange={setMood}
          />
        </>
      ) : (
        <View style={styles.infoCard}>
          <Ionicons
            name="information-circle-outline"
            size={22}
            color="#7651A6"
          />

          <Text style={styles.infoText}>
            Discover real artists, save your favorite
            songs and listen to available music previews.
          </Text>
        </View>
      )}

      {/* ERROR MESSAGE */}

      {error ? (
        <Text style={styles.error}>
          {error}
        </Text>
      ) : null}

      {/* RESULT COUNT */}

      <View style={styles.summary}>
        <Text style={styles.count}>
          {results.length} results
        </Text>

        <Pressable onPress={clear}>
          <Text style={styles.clear}>
            Clear
          </Text>
        </Pressable>
      </View>

      {/* MUSIC LIST */}

      {loading ? (
        <View style={styles.loading}>
          <ActivityIndicator
            size="large"
            color={COLORS.primary}
          />

          <Text style={styles.subtitle}>
            Finding your music...
          </Text>
        </View>
      ) : (
        <FlatList
          data={results}
          keyExtractor={(item) => item.id}
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={styles.list}
          extraData={{
            previewId,
            playing: previewStatus.playing,
          }}
          renderItem={
            mode === 'online'
              ? renderOnlineSong
              : ({ item }) => (
                  <SongRow
                    song={item}
                    queue={queue}
                  />
                )
          }
          ListEmptyComponent={
            <EmptyState
              icon="search-outline"
              title={
                mode === 'online' && !searched
                  ? 'Discover new music'
                  : 'No songs found'
              }
              message={
                mode === 'online' && !searched
                  ? 'Search for your favorite artist or song.'
                  : 'Try another search or clear the filters.'
              }
            />
          }
          ListFooterComponent={
            mode === 'online' && results.length > 0
              ? (
                <Text style={styles.credit}>
                  Music previews provided by iTunes.
                </Text>
              )
              : null
          }
        />
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: {
    padding: 20,
  },

  heading: {
    fontSize: 32,
    fontWeight: '900',
    color: COLORS.text,
  },

  subtitle: {
    fontSize: 14,
    color: COLORS.textSecondary,
    marginTop: 6,
  },

  modeRow: {
    flexDirection: 'row',
    gap: 10,
    paddingHorizontal: 16,
    marginBottom: 18,
  },

  modeButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: '#FFFFFF',
    paddingVertical: 14,
    borderRadius: 25,
    borderWidth: 1,
    borderColor: COLORS.border,
  },

  activeMode: {
    backgroundColor: '#CDB4F6',
    borderColor: '#CDB4F6',
  },

  modeText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#493653',
  },

  searchRow: {
    flexDirection: 'row',
    marginHorizontal: 16,
    gap: 8,
  },

  search: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 30,
    paddingHorizontal: 14,
    gap: 8,
    borderWidth: 1,
    borderColor: COLORS.border,
  },

  input: {
    flex: 1,
    minHeight: 48,
    fontSize: 14,
    color: COLORS.text,
  },

  searchButton: {
    backgroundColor: '#FFC8DD',
    borderRadius: 30,
    paddingHorizontal: 18,
    justifyContent: 'center',
  },

  searchButtonText: {
    fontWeight: '800',
    color: '#493653',
  },

  filterRow: {
    flexGrow: 0,
    flexShrink: 0,
    marginTop: 10,
  },

  filters: {
    paddingHorizontal: 16,
    gap: 8,
  },

  infoCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: '#EDE1FF',
    borderRadius: 18,
    margin: 16,
    padding: 14,
  },

  infoText: {
    flex: 1,
    color: '#7651A6',
    fontSize: 13,
    lineHeight: 19,
  },

  summary: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 14,
  },

  count: {
    color: COLORS.textSecondary,
    fontWeight: '600',
  },

  clear: {
    color: COLORS.primary,
    fontWeight: '700',
  },

  list: {
    paddingBottom: 24,
  },

  loading: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
  },

  error: {
    margin: 16,
    padding: 12,
    borderRadius: 12,
    backgroundColor: '#FFE0E8',
    color: '#D64565',
  },

  credit: {
    textAlign: 'center',
    color: COLORS.textSecondary,
    fontSize: 11,
    padding: 16,
  },
});