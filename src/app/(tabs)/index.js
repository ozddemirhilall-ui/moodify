import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { useState } from 'react';

import {
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import Button from '../../components/Button';
import PlaylistCard from '../../components/PlaylistCard';
import Screen, {
  StorageWarning,
} from '../../components/Screen';

import SectionHeader from '../../components/SectionHeader';
import SongCarousel from '../../components/SongCarousel';
import SongRow from '../../components/SongRow';

import {
  GENRES,
  MOODS,
} from '../../constants/categories';

import { COLORS } from '../../constants/theme';

import {
  recentSongIds,
  useLibraryStore,
} from '../../store/useLibraryStore';

import { useMusicStore } from '../../store/useMusicStore';

import { greeting } from '../../utils/format';
import { recommend } from '../../utils/stats';

const MOOD_EMOJIS = {
  Happy: '☀️',
  Chill: '🌿',
  Energetic: '⚡',
  Focus: '🎧',
  Sad: '🌧️',
  Romantic: '💗',
};

const GENRE_COLORS = [
  '#FFC8DD',
  '#FFD6A5',
  '#BDE8D5',
  '#BDE0FE',
  '#E5D2FA',
  '#FFF0B3',
];

export default function HomeScreen() {
  const songs = useMusicStore((s) => s.songs);

  const {
    username,
    history,
    favorites,
    playCounts,
    playlists,
    storageError,
  } = useLibraryStore();

  const [mood, setMood] = useState(null);

  const featured = songs.filter(
    (song) => song.featured
  );

  const recentIds = recentSongIds(history).slice(0, 8);

  const recent = recentIds
    .map((id) => songs.find((song) => song.id === id))
    .filter(Boolean);

  const moodSongs = mood
    ? songs.filter((song) => song.mood === mood)
    : [];

  const moodQueue = moodSongs.map((song) => song.id);

  const recommended = recommend(
    songs,
    playCounts,
    favorites,
    recentIds
  );

  const heroSong = featured[0] || songs[0];

  return (
    <Screen>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.content}
      >
        {/* BRAND AND PROFILE */}

        <View style={styles.topBar}>
          <View style={styles.brand}>
            <Ionicons
              name="musical-notes"
              size={25}
              color={COLORS.primary}
            />

            <Text style={styles.logo}>
              moodify.
            </Text>
          </View>

          <Pressable
            style={styles.avatar}
            onPress={() => router.push('/profile')}
            accessibilityLabel="Open profile"
          >
            <Text style={styles.avatarText}>
              {(username || 'M')
                .charAt(0)
                .toUpperCase()}
            </Text>
          </Pressable>
        </View>

        {/* GREETING */}

        <View style={styles.welcome}>
          <Text style={styles.dateLabel}>
            YOUR PERSONAL MUSIC SPACE
          </Text>

          <Text style={styles.greeting}>
            {greeting()}, {username || 'Music Lover'}! ✨
          </Text>

          <Text style={styles.subtitle}>
            Find your sound, feel your mood.
          </Text>
        </View>

        {/* SEARCH */}

        <Pressable
          style={styles.search}
          onPress={() => router.push('/explore')}
          accessibilityLabel="Search music"
        >
          <Ionicons
            name="search-outline"
            size={22}
            color={COLORS.textSecondary}
          />

          <Text style={styles.searchText}>
            Find your favorite music
          </Text>

          <Ionicons
            name="arrow-forward"
            size={18}
            color={COLORS.primary}
          />
        </Pressable>

        {/* HERO BANNER */}

        <LinearGradient
          colors={['#E5D2FA', '#FFC8DD']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.hero}
        >
          <View style={styles.heroContent}>
            <Text style={styles.heroLabel}>
              YOUR DAILY ESCAPE
            </Text>

            <Text style={styles.heroTitle}>
              Life sounds better with music.
            </Text>

            <Text style={styles.heroSubtitle}>
              Discover something beautiful today.
            </Text>

            <Pressable
              style={styles.heroButton}
              onPress={() => router.push('/explore')}
            >
              <Text style={styles.heroButtonText}>
                Explore music
              </Text>

              <Ionicons
                name="arrow-forward"
                size={16}
                color="#7651A6"
              />
            </Pressable>
          </View>

          <View style={styles.heroArtwork}>
            {heroSong ? (
              <Image
                source={heroSong.cover}
                style={styles.heroImage}
              />
            ) : (
              <Ionicons
                name="disc-outline"
                size={100}
                color="#7651A6"
              />
            )}

            <Text style={styles.sparkle}>✦</Text>
          </View>
        </LinearGradient>

        {storageError ? <StorageWarning /> : null}

        {/* MOOD MATCH */}

        <View style={styles.sectionIntro}>
          <Text style={styles.sectionTitle}>
            How are you feeling?
          </Text>

          <Text style={styles.subtitle}>
            Let music match your mood.
          </Text>
        </View>

        <View style={styles.moodGrid}>
          {MOODS.map((item) => (
            <Pressable
              key={item.name}
              style={styles.moodWrapper}
              accessibilityRole="button"
              accessibilityState={{
                selected: mood === item.name,
              }}
              onPress={() =>
                setMood(
                  mood === item.name
                    ? null
                    : item.name
                )
              }
            >
              <LinearGradient
                colors={item.colors}
                style={[
                  styles.moodCard,
                  mood === item.name &&
                    styles.selectedMood,
                ]}
              >
                <Text style={styles.emoji}>
                  {MOOD_EMOJIS[item.name] || '🎵'}
                </Text>

                <Text style={styles.moodName}>
                  {item.name}
                </Text>

                {mood === item.name && (
                  <View style={styles.check}>
                    <Ionicons
                      name="checkmark"
                      size={14}
                      color="#FFFFFF"
                    />
                  </View>
                )}
              </LinearGradient>
            </Pressable>
          ))}
        </View>

        {/* MOOD RESULTS */}

        {mood && (
          <View style={styles.moodResults}>
            <View style={styles.resultHeader}>
              <Text style={styles.resultTitle}>
                {mood} Mix
              </Text>

              <Pressable
                onPress={() => setMood(null)}
                accessibilityLabel="Clear mood filter"
              >
                <Ionicons
                  name="close-circle-outline"
                  size={24}
                  color={COLORS.textSecondary}
                />
              </Pressable>
            </View>

            <Text style={styles.resultCount}>
              {moodSongs.length} songs for your mood
            </Text>

            {moodSongs.length ? (
              moodSongs.map((song) => (
                <SongRow
                  key={song.id}
                  song={song}
                  queue={moodQueue}
                />
              ))
            ) : (
              <Text style={styles.emptyText}>
                No songs found for this mood.
              </Text>
            )}
          </View>
        )}

        {/* FEATURED SONGS */}

        <SectionHeader title="Featured Songs" />

        <SongCarousel
          songs={featured}
          size={165}
        />

        {/* RECENTLY PLAYED */}

        <SectionHeader title="Recently Played" />

        {recent.length ? (
          <SongCarousel songs={recent} />
        ) : (
          <View style={styles.emptyCard}>
            <Ionicons
              name="headset-outline"
              size={32}
              color={COLORS.primary}
            />

            <Text style={styles.emptyTitle}>
              Your listening journey starts here
            </Text>

            <Text style={styles.emptyText}>
              Play a song to create your history.
            </Text>
          </View>
        )}

        {/* RECOMMENDATIONS */}

        <SectionHeader title="Made for You" />

        <SongCarousel songs={recommended} />

        {/* GENRES */}

        <SectionHeader title="Explore Genres" />

        <View style={styles.genreGrid}>
          {GENRES.map((genre, index) => (
            <Pressable
              key={genre}
              style={styles.genreWrapper}
              onPress={() =>
                router.push({
                  pathname: '/explore',
                  params: {
                    genre,
                    at: Date.now(),
                  },
                })
              }
            >
              <View
                style={[
                  styles.genreCard,
                  {
                    backgroundColor:
                      GENRE_COLORS[
                        index % GENRE_COLORS.length
                      ],
                  },
                ]}
              >
                <Text style={styles.genreText}>
                  {genre}
                </Text>

                <Ionicons
                  name="musical-notes"
                  size={26}
                  color="#7651A6"
                />
              </View>
            </Pressable>
          ))}
        </View>

        {/* PLAYLISTS */}

        <SectionHeader
          title="Your Playlists"
          actionTitle="See all"
          onAction={() => router.push('/library')}
        />

        {playlists.length ? (
          playlists
            .slice(0, 3)
            .map((playlist) => (
              <PlaylistCard
                key={playlist.id}
                playlist={playlist}
              />
            ))
        ) : (
          <View style={styles.playlistEmpty}>
            <Ionicons
              name="albums-outline"
              size={38}
              color={COLORS.primary}
            />

            <Text style={styles.emptyTitle}>
              Create your own vibe
            </Text>

            <Text style={styles.emptyText}>
              Collect your favorite songs in one place.
            </Text>

            <Button
              title="Create Playlist"
              icon="add"
              onPress={() =>
                router.push('/playlist/create')
              }
            />
          </View>
        )}

        <Text style={styles.footer}>
          Made for every mood ♡
        </Text>
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: {
    paddingBottom: 32,
  },

  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingTop: 12,
  },

  brand: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
  },

  logo: {
    fontSize: 30,
    fontWeight: '900',
    color: COLORS.accent,
    letterSpacing: -1.5,
  },

  avatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#E5D2FA',
    alignItems: 'center',
    justifyContent: 'center',
  },

  avatarText: {
    fontSize: 19,
    fontWeight: '800',
    color: '#7651A6',
  },

  welcome: {
    paddingHorizontal: 20,
    paddingTop: 24,
    paddingBottom: 16,
  },

  dateLabel: {
    fontSize: 10,
    letterSpacing: 1.6,
    fontWeight: '700',
    color: COLORS.primary,
    marginBottom: 8,
  },

  greeting: {
    fontSize: 28,
    fontWeight: '800',
    color: COLORS.text,
    letterSpacing: -0.7,
  },

  subtitle: {
    fontSize: 14,
    color: COLORS.textSecondary,
    marginTop: 6,
  },

  search: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: 20,
    marginBottom: 20,
    padding: 15,
    borderRadius: 30,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: '#FFFFFF',
    gap: 10,
  },

  searchText: {
    flex: 1,
    color: COLORS.textSecondary,
    fontSize: 14,
  },

  hero: {
    marginHorizontal: 20,
    padding: 20,
    borderRadius: 26,
    flexDirection: 'row',
    alignItems: 'center',
    overflow: 'hidden',
    minHeight: 190,
  },

  heroContent: {
    flex: 1,
    zIndex: 1,
  },

  heroLabel: {
    fontSize: 9,
    letterSpacing: 1.2,
    fontWeight: '800',
    color: '#7651A6',
  },

  heroTitle: {
    fontSize: 25,
    fontWeight: '900',
    color: '#493653',
    marginTop: 8,
    lineHeight: 29,
  },

  heroSubtitle: {
    color: '#765F80',
    fontSize: 12,
    marginTop: 8,
  },

  heroButton: {
    backgroundColor: '#FFFFFF',
    borderRadius: 30,
    alignSelf: 'flex-start',
    paddingHorizontal: 13,
    paddingVertical: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 15,
  },

  heroButtonText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#7651A6',
  },

  heroArtwork: {
    width: 110,
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: 8,
  },

  heroImage: {
    width: 105,
    height: 105,
    borderRadius: 53,
    borderWidth: 5,
    borderColor: '#FFFFFF',
    transform: [{ rotate: '10deg' }],
  },

  sparkle: {
    position: 'absolute',
    top: -22,
    right: 0,
    fontSize: 36,
    color: '#FFFFFF',
  },

  sectionIntro: {
    paddingHorizontal: 20,
    marginTop: 28,
    marginBottom: 12,
  },

  sectionTitle: {
    fontSize: 23,
    fontWeight: '800',
    color: COLORS.text,
  },

  moodGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: 15,
  },

  moodWrapper: {
    width: '33.33%',
    padding: 5,
  },

  moodCard: {
    height: 105,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: 'transparent',
    gap: 6,
  },

  selectedMood: {
    borderColor: '#9562C7',
  },

  emoji: {
    fontSize: 30,
  },

  moodName: {
    fontSize: 13,
    fontWeight: '700',
    color: '#493653',
  },

  check: {
    position: 'absolute',
    top: 6,
    right: 6,
    backgroundColor: '#9562C7',
    borderRadius: 12,
    padding: 3,
  },

  moodResults: {
    margin: 20,
    backgroundColor: '#FFFFFF',
    borderRadius: 22,
    padding: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
  },

  resultHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },

  resultTitle: {
    fontSize: 21,
    fontWeight: '800',
    color: COLORS.text,
  },

  resultCount: {
    color: COLORS.textSecondary,
    fontSize: 12,
    marginVertical: 8,
  },

  emptyCard: {
    marginHorizontal: 20,
    backgroundColor: '#F0E5FA',
    padding: 22,
    borderRadius: 22,
    alignItems: 'center',
    gap: 8,
  },

  emptyTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.text,
    textAlign: 'center',
  },

  emptyText: {
    fontSize: 13,
    color: COLORS.textSecondary,
    textAlign: 'center',
    lineHeight: 20,
  },

  genreGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: 15,
  },

  genreWrapper: {
    width: '50%',
    padding: 5,
  },

  genreCard: {
    minHeight: 78,
    borderRadius: 18,
    padding: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },

  genreText: {
    fontSize: 16,
    fontWeight: '800',
    color: '#493653',
  },

  playlistEmpty: {
    marginHorizontal: 20,
    backgroundColor: '#FFE8EF',
    padding: 24,
    borderRadius: 24,
    alignItems: 'center',
    gap: 12,
  },

  footer: {
    textAlign: 'center',
    marginTop: 30,
    color: COLORS.textSecondary,
    fontSize: 12,
  },
});