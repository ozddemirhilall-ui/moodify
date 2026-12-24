import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useLocalSearchParams } from 'expo-router';
import { useState } from 'react';

import {
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import AddToPlaylistSheet from '../../components/AddToPlaylistSheet';
import EmptyState from '../../components/EmptyState';
import Screen from '../../components/Screen';
import SectionHeader from '../../components/SectionHeader';
import SongCarousel from '../../components/SongCarousel';

import { COLORS } from '../../constants/theme';
import { useLibraryStore } from '../../store/useLibraryStore';
import { useMusicStore, useSong } from '../../store/useMusicStore';
import { usePlayerStore } from '../../store/usePlayerStore';

import { formatTime } from '../../utils/format';
import { goBack } from '../../utils/navigation';
import { related } from '../../utils/stats';

export default function SongDetailsScreen() {
  const { id } = useLocalSearchParams();

  const song = useSong(id);
  const songs = useMusicStore((s) => s.songs);

  const isFavorite = useLibraryStore(
    (s) => s.favorites.includes(id)
  );

  const toggleFavorite = useLibraryStore(
    (s) => s.toggleFavorite
  );

  const isPlaying = usePlayerStore(
    (s) => s.currentId === id && s.isPlaying
  );

  const [sheet, setSheet] = useState(false);

  if (!song) {
    return (
      <Screen back title="Song">
        <EmptyState
          icon="alert-circle-outline"
          title="Song not found"
          message="This song is no longer available."
          actionTitle="Go back"
          onAction={goBack}
        />
      </Screen>
    );
  }

  const suggestions = related(songs, song);

  function play() {
    const {
      currentId,
      toggle,
      playSong,
    } = usePlayerStore.getState();

    if (currentId === song.id) {
      toggle();
    } else {
      playSong(song.id, [
        song.id,
        ...suggestions.map((item) => item.id),
      ]);
    }
  }

  const details = [
    {
      label: 'Album',
      value: song.album,
      icon: 'albums-outline',
    },
    {
      label: 'Genre',
      value: song.genre,
      icon: 'musical-notes-outline',
    },
    {
      label: 'Mood',
      value: song.mood,
      icon: 'happy-outline',
    },
    {
      label: 'Duration',
      value: formatTime(song.duration),
      icon: 'time-outline',
    },
  ];

  return (
    <Screen back title="Song Details" miniPlayer>
      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >

        {/* ALBUM COVER */}

        <LinearGradient
          colors={['#E5D2FA', '#FFC8DD', '#FFE5F0']}
          style={styles.hero}
        >
          <Image
            source={song.cover}
            style={styles.cover}
          />

          <Text style={styles.title}>
            {song.title}
          </Text>

          <Text style={styles.artist}>
            {song.artist}
          </Text>

          <View style={styles.tags}>
            <View style={styles.moodTag}>
              <Ionicons
                name="sparkles-outline"
                size={15}
                color="#493653"
              />

              <Text style={styles.tagText}>
                {song.mood}
              </Text>
            </View>

            <View style={styles.genreTag}>
              <Text style={styles.tagText}>
                {song.genre}
              </Text>
            </View>
          </View>
        </LinearGradient>

        {/* PLAY, FAVORITE AND PLAYLIST */}

        <View style={styles.actions}>
          <Pressable
            style={styles.playWrapper}
            onPress={play}
            accessibilityLabel={
              isPlaying ? 'Pause song' : 'Play song'
            }
          >
            <LinearGradient
              colors={['#CDB4F6', '#FFC8DD']}
              style={styles.playButton}
            >
              <Ionicons
                name={isPlaying ? 'pause' : 'play'}
                size={23}
                color="#493653"
              />

              <Text style={styles.playText}>
                {isPlaying ? 'Pause' : 'Play song'}
              </Text>
            </LinearGradient>
          </Pressable>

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
                isFavorite ? 'heart' : 'heart-outline'
              }
              size={26}
              color="#C16BA0"
            />
          </Pressable>

          <Pressable
            style={styles.addButton}
            onPress={() => setSheet(true)}
            accessibilityLabel="Add to playlist"
          >
            <Ionicons
              name="add"
              size={29}
              color="#7651A6"
            />
          </Pressable>
        </View>

        {/* SONG INFORMATION */}

        <SectionHeader title="About this song" />

        <View style={styles.details}>
          {details.map((item) => (
            <View
              key={item.label}
              style={styles.detailRow}
            >
              <View style={styles.detailIcon}>
                <Ionicons
                  name={item.icon}
                  size={19}
                  color="#7651A6"
                />
              </View>

              <Text style={styles.label}>
                {item.label}
              </Text>

              <Text style={styles.value}>
                {item.value || 'Unknown'}
              </Text>
            </View>
          ))}
        </View>

        {/* MUSIC RECOMMENDATIONS */}

        {suggestions.length > 0 ? (
          <>
            <SectionHeader
              title="You may also like ✨"
            />

            <Text style={styles.hint}>
              Discover songs with a similar mood
              or genre.
            </Text>

            <SongCarousel songs={suggestions} />
          </>
        ) : null}

        <View style={styles.footerCard}>
          <Ionicons
            name="musical-notes"
            size={24}
            color="#9562C7"
          />

          <Text style={styles.footerText}>
            Every song has a feeling ♡
          </Text>
        </View>
      </ScrollView>

      <AddToPlaylistSheet
        songId={song.id}
        visible={sheet}
        onClose={() => setSheet(false)}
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

  cover: {
    width: '85%',
    maxWidth: 300,
    aspectRatio: 1,
    borderRadius: 24,
    backgroundColor: '#E5D2FA',
  },

  title: {
    fontSize: 28,
    fontWeight: '900',
    color: '#493653',
    textAlign: 'center',
    marginTop: 8,
  },

  artist: {
    fontSize: 15,
    color: '#806E89',
    textAlign: 'center',
  },

  tags: {
    flexDirection: 'row',
    gap: 8,
  },

  moodTag: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: '#BDE8D5',
    paddingHorizontal: 13,
    paddingVertical: 8,
    borderRadius: 20,
  },

  genreTag: {
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 13,
    paddingVertical: 8,
    borderRadius: 20,
  },

  tagText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#493653',
  },

  actions: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: 16,
    marginBottom: 16,
    gap: 10,
  },

  playWrapper: {
    flex: 1,
  },

  playButton: {
    minHeight: 54,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 30,
    gap: 8,
  },

  playText: {
    fontSize: 16,
    fontWeight: '800',
    color: '#493653',
  },

  favoriteButton: {
    width: 54,
    height: 54,
    borderRadius: 27,
    backgroundColor: '#FFE1ED',
    alignItems: 'center',
    justifyContent: 'center',
  },

  addButton: {
    width: 54,
    height: 54,
    borderRadius: 27,
    backgroundColor: '#E5D2FA',
    alignItems: 'center',
    justifyContent: 'center',
  },

  details: {
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    marginHorizontal: 16,
    marginBottom: 18,
    padding: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
  },

  detailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingVertical: 8,
  },

  detailIcon: {
    width: 36,
    height: 36,
    borderRadius: 12,
    backgroundColor: '#EDE1FF',
    alignItems: 'center',
    justifyContent: 'center',
  },

  label: {
    flex: 1,
    color: COLORS.textSecondary,
    fontSize: 14,
  },

  value: {
    flexShrink: 1,
    maxWidth: '50%',
    color: COLORS.text,
    fontWeight: '700',
    textAlign: 'right',
  },

  hint: {
    color: COLORS.textSecondary,
    fontSize: 13,
    paddingHorizontal: 16,
    marginBottom: 14,
  },

  footerCard: {
    backgroundColor: '#EDE1FF',
    margin: 16,
    padding: 20,
    borderRadius: 22,
    alignItems: 'center',
    gap: 8,
  },

  footerText: {
    color: '#7651A6',
    fontSize: 13,
    fontWeight: '600',
  },
});