import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useState } from 'react';

import {
  Image,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import Button from '../../components/Button';
import ConfirmDialog from '../../components/ConfirmDialog';
import FormField from '../../components/FormField';
import Screen from '../../components/Screen';
import SectionHeader from '../../components/SectionHeader';

import { COLORS } from '../../constants/theme';

import { useLibraryStore } from '../../store/useLibraryStore';
import { useMusicStore } from '../../store/useMusicStore';
import { usePlayerStore } from '../../store/usePlayerStore';

import {
  topGenre,
  totalPlays,
} from '../../utils/stats';

import {
  validateUsername,
} from '../../utils/validation';

const PALETTE = [
  '#CDB4F6',
  '#FFC8DD',
  '#BDE8D5',
  '#FFD6A5',
  '#BDE0FE',
];

function StatCard({
  label,
  value,
  icon,
  color,
}) {
  return (
    <View style={styles.statTile}>
      <View
        style={[
          styles.statCard,
          { backgroundColor: color },
        ]}
      >
        <Ionicons
          name={icon}
          size={27}
          color="#7651A6"
        />

        <Text style={styles.statValue}>
          {value}
        </Text>

        <Text style={styles.statLabel}>
          {label}
        </Text>
      </View>
    </View>
  );
}

export default function ProfileScreen() {
  const songs = useMusicStore((s) => s.songs);

  const {
    username,
    favorites,
    playlists,
    history,
    playCounts,
    setUsername,
    clearHistory,
    resetData,
  } = useLibraryStore();

  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(username);
  const [error, setError] = useState('');
  const [confirm, setConfirm] = useState(null);

  // USER INITIALS

  const initials = (username || 'Music Lover')
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((word) => word[0])
    .join('')
    .toUpperCase();

  // LISTENING STATISTICS

  const plays = totalPlays(playCounts);

  const favoriteGenre =
    topGenre(songs, playCounts);

  const genreCounts = {};

  songs.forEach((song) => {
    const count = playCounts[song.id] || 0;

    if (count > 0) {
      genreCounts[song.genre] =
        (genreCounts[song.genre] || 0) + count;
    }
  });

  const genreStats = Object.entries(genreCounts)
    .map(([genre, count]) => ({
      genre,
      count,
      percentage: plays
        ? Math.round((count / plays) * 100)
        : 0,
    }))
    .sort((a, b) => b.count - a.count);

  // MOST PLAYED SONG

  const mostPlayed = [...songs]
    .filter(
      (song) => (playCounts[song.id] || 0) > 0
    )
    .sort(
      (a, b) =>
        (playCounts[b.id] || 0) -
        (playCounts[a.id] || 0)
    )[0];

  // PROFILE UPDATE

  function save() {
    const message = validateUsername(draft);

    setError(message);

    if (message) return;

    setUsername(draft.trim());
    setEditing(false);
  }

  // DELETE CONFIRMATION

  function onConfirm() {
    if (confirm === 'reset') {
      usePlayerStore.getState().stop();

      resetData();
      setEditing(false);
    } else {
      clearHistory();
    }

    setConfirm(null);
  }

  return (
    <Screen>
      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >

        {/* PAGE HEADER */}

        <View style={styles.header}>
          <Text style={styles.heading}>
            My Profile ✨
          </Text>

          <Text style={styles.subtitle}>
            Your music tells your story.
          </Text>
        </View>

        {/* PROFILE CARD */}

        <LinearGradient
          colors={[
            '#E5D2FA',
            '#FFC8DD',
            '#FFE5F0',
          ]}
          style={styles.profileCard}
        >
          <View style={styles.avatar}>
            <Text style={styles.initials}>
              {initials}
            </Text>
          </View>

          <Text style={styles.name}>
            {username}
          </Text>

          <Text style={styles.profileSubtitle}>
            Moodify Music Lover ♡
          </Text>

          {editing ? (
            <View style={styles.form}>
              <FormField
                label="Your name"
                value={draft}
                onChangeText={(value) => {
                  setDraft(value);
                  setError('');
                }}
                error={error}
                autoFocus
                returnKeyType="done"
                onSubmitEditing={save}
              />

              <Button
                title="Save changes"
                onPress={save}
              />

              <Button
                title="Cancel"
                variant="outline"
                onPress={() => setEditing(false)}
              />
            </View>
          ) : (
            <Button
              title="Edit profile"
              icon="create-outline"
              variant="outline"
              onPress={() => {
                setDraft(username);
                setError('');
                setEditing(true);
              }}
            />
          )}
        </LinearGradient>

        {/* STATISTICS */}

        <SectionHeader
          title="Your Music in Numbers"
        />

        <View style={styles.stats}>
          <StatCard
            label="Favorite songs"
            value={favorites.length}
            icon="heart"
            color="#FFC8DD"
          />

          <StatCard
            label="Playlists"
            value={playlists.length}
            icon="library"
            color="#E5D2FA"
          />

          <StatCard
            label="Unique songs"
            value={Object.keys(playCounts).length}
            icon="headset"
            color="#BDE8D5"
          />

          <StatCard
            label="Total plays"
            value={plays}
            icon="musical-notes"
            color="#FFD6A5"
          />
        </View>

        {/* TOP GENRE */}

        <LinearGradient
          colors={['#BDE0FE', '#E5D2FA']}
          style={styles.genreCard}
        >
          <View style={styles.genreInfo}>
            <Text style={styles.smallLabel}>
              YOUR TOP GENRE
            </Text>

            <Text style={styles.genreTitle}>
              {favoriteGenre || 'Not discovered yet'}
            </Text>

            <Text style={styles.subtitle}>
              {favoriteGenre
                ? 'The sound of your world.'
                : 'Listen to music to discover your style.'}
            </Text>
          </View>

          <Ionicons
            name="musical-notes"
            size={42}
            color="#7651A6"
          />
        </LinearGradient>

        {/* MOST PLAYED SONG */}

        {mostPlayed ? (
          <>
            <SectionHeader
              title="Your Favorite Sound"
            />

            <View style={styles.topSong}>
              <Image
                source={mostPlayed.cover}
                style={styles.topCover}
              />

              <View style={styles.flex}>
                <Text style={styles.smallLabel}>
                  MOST PLAYED SONG
                </Text>

                <Text style={styles.songTitle}>
                  {mostPlayed.title}
                </Text>

                <Text style={styles.subtitle}>
                  {mostPlayed.artist}
                </Text>

                <Text style={styles.playCount}>
                  {playCounts[mostPlayed.id]} plays
                </Text>
              </View>

              <Ionicons
                name="trophy"
                size={28}
                color="#D6A044"
              />
            </View>
          </>
        ) : null}

        {/* LISTENING HABITS */}

        <SectionHeader
          title="Your Listening Habits"
        />

        <View style={styles.chartCard}>
          {genreStats.length > 0 ? (
            genreStats.map((item, index) => (
              <View
                key={item.genre}
                style={styles.chartItem}
              >
                <View style={styles.chartRow}>
                  <Text style={styles.chartLabel}>
                    {item.genre}
                  </Text>

                  <Text style={styles.percentage}>
                    {item.percentage}%
                  </Text>
                </View>

                <View style={styles.chartTrack}>
                  <View
                    style={[
                      styles.chartFill,
                      {
                        width: `${item.percentage}%`,
                        backgroundColor:
                          PALETTE[index % PALETTE.length],
                      },
                    ]}
                  />
                </View>
              </View>
            ))
          ) : (
            <View style={styles.empty}>
              <Ionicons
                name="stats-chart-outline"
                size={40}
                color="#CDB4F6"
              />

              <Text style={styles.emptyTitle}>
                Your story starts here
              </Text>

              <Text style={styles.emptyText}>
                Play some songs to discover
                your listening habits.
              </Text>
            </View>
          )}
        </View>

        {/* LISTENING HISTORY */}

        <SectionHeader
          title="Listening History"
          actionTitle={
            history.length ? 'Clear' : undefined
          }
          onAction={() => setConfirm('history')}
        />

        {history.length > 0 ? (
          history.slice(0, 20).map((entry, index) => {
            const song = songs.find(
              (item) => item.id === entry.songId
            );

            if (!song) return null;

            return (
              <View
                key={`${entry.songId}-${entry.playedAt}-${index}`}
                style={styles.historyRow}
              >
                <Image
                  source={song.cover}
                  style={styles.historyCover}
                />

                <View style={styles.flex}>
                  <Text
                    style={styles.songTitle}
                    numberOfLines={1}
                  >
                    {song.title}
                  </Text>

                  <Text style={styles.historyArtist}>
                    {song.artist}
                  </Text>

                  <Text style={styles.date}>
                    {new Date(
                      entry.playedAt
                    ).toLocaleString('en-GB', {
                      dateStyle: 'medium',
                      timeStyle: 'short',
                    })}
                  </Text>
                </View>

                <Ionicons
                  name="time-outline"
                  size={20}
                  color="#9562C7"
                />
              </View>
            );
          })
        ) : (
          <View style={styles.chartCard}>
            <View style={styles.empty}>
              <Ionicons
                name="time-outline"
                size={34}
                color="#CDB4F6"
              />

              <Text style={styles.emptyText}>
                Your listening history is empty.
              </Text>
            </View>
          </View>
        )}

        {/* ABOUT APPLICATION */}

        <SectionHeader title="About Moodify" />

        <View style={styles.about}>
          <View style={styles.aboutIcon}>
            <Ionicons
              name="musical-notes"
              size={30}
              color="#7651A6"
            />
          </View>

          <Text style={styles.aboutTitle}>
            Moodify 1.0.0
          </Text>

          <Text style={styles.aboutSlogan}>
            Your Mood, Your Music.
          </Text>

          <Text style={styles.aboutText}>
            A personalized music discovery
            application built with React Native,
            Expo and Zustand.
          </Text>

          <Text style={styles.aboutText}>
            Offline tracks are original demo
            content. Online music previews are
            provided by iTunes.
          </Text>

          <View style={styles.techRow}>
            {[
              'React Native',
              'Expo',
              'Zustand',
              'AsyncStorage',
            ].map((tech) => (
              <View
                key={tech}
                style={styles.techTag}
              >
                <Text style={styles.techText}>
                  {tech}
                </Text>
              </View>
            ))}
          </View>
        </View>

        {/* RESET DATA */}

        <Button
          title="Reset my data"
          icon="trash-outline"
          variant="danger"
          style={styles.reset}
          onPress={() => setConfirm('reset')}
        />

        <Text style={styles.footer}>
          Every mood has a melody ♡
        </Text>
      </ScrollView>

      {/* CONFIRMATION DIALOG */}

      <ConfirmDialog
        visible={confirm !== null}
        title={
          confirm === 'reset'
            ? 'Reset all data?'
            : 'Clear history?'
        }
        message={
          confirm === 'reset'
            ? 'Your name, favorites, playlists and history will be deleted. This cannot be undone.'
            : 'Your listening history and play statistics will be deleted.'
        }
        confirmTitle={
          confirm === 'reset'
            ? 'Reset'
            : 'Clear'
        }
        onConfirm={onConfirm}
        onCancel={() => setConfirm(null)}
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
    padding: 20,
  },

  heading: {
    color: COLORS.text,
    fontSize: 32,
    fontWeight: '900',
    letterSpacing: -1,
  },

  subtitle: {
    color: COLORS.textSecondary,
    fontSize: 13,
    marginTop: 5,
    lineHeight: 20,
  },

  profileCard: {
    marginHorizontal: 16,
    marginBottom: 16,
    borderRadius: 30,
    padding: 24,
    alignItems: 'center',
    gap: 12,
  },

  avatar: {
    width: 94,
    height: 94,
    borderRadius: 47,
    backgroundColor: '#FFFFFF',
    borderWidth: 5,
    borderColor: '#F0E5FA',
    alignItems: 'center',
    justifyContent: 'center',
  },

  initials: {
    color: '#9562C7',
    fontSize: 32,
    fontWeight: '900',
  },

  name: {
    color: '#493653',
    fontSize: 26,
    fontWeight: '900',
  },

  profileSubtitle: {
    color: '#7651A6',
    fontSize: 13,
  },

  form: {
    alignSelf: 'stretch',
    gap: 10,
  },

  stats: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: 10,
  },

  statTile: {
    width: '50%',
    padding: 6,
  },

  statCard: {
    borderRadius: 23,
    padding: 17,
    minHeight: 138,
    gap: 9,
  },

  statValue: {
    color: '#493653',
    fontSize: 32,
    fontWeight: '900',
  },

  statLabel: {
    color: '#493653',
    fontSize: 13,
    fontWeight: '700',
  },

  genreCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 15,
    margin: 16,
    padding: 22,
    borderRadius: 24,
  },

  genreInfo: {
    flex: 1,
  },

  smallLabel: {
    fontSize: 10,
    letterSpacing: 1.4,
    fontWeight: '800',
    color: '#7651A6',
  },

  genreTitle: {
    color: '#493653',
    fontSize: 26,
    fontWeight: '900',
    marginTop: 9,
  },

  topSong: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 13,
    backgroundColor: '#FFF0D8',
    marginHorizontal: 16,
    padding: 14,
    borderRadius: 24,
  },

  topCover: {
    width: 76,
    height: 76,
    borderRadius: 16,
  },

  songTitle: {
    color: COLORS.text,
    fontSize: 15,
    fontWeight: '800',
    marginTop: 4,
  },

  playCount: {
    color: '#9562C7',
    fontSize: 12,
    fontWeight: '700',
    marginTop: 5,
  },

  chartCard: {
    backgroundColor: '#FFFFFF',
    marginHorizontal: 16,
    padding: 20,
    borderRadius: 24,
    borderWidth: 1,
    borderColor: COLORS.border,
    gap: 18,
  },

  chartItem: {
    gap: 8,
  },

  chartRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },

  chartLabel: {
    color: COLORS.text,
    fontSize: 14,
    fontWeight: '700',
  },

  percentage: {
    color: COLORS.textSecondary,
    fontSize: 13,
  },

  chartTrack: {
    height: 12,
    borderRadius: 10,
    backgroundColor: '#F3EDF5',
    overflow: 'hidden',
  },

  chartFill: {
    height: 12,
    borderRadius: 10,
  },

  empty: {
    alignItems: 'center',
    gap: 10,
    paddingVertical: 12,
  },

  emptyTitle: {
    color: COLORS.text,
    fontSize: 16,
    fontWeight: '800',
  },

  emptyText: {
    color: COLORS.textSecondary,
    textAlign: 'center',
    fontSize: 13,
    lineHeight: 20,
  },

  historyRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    marginHorizontal: 16,
    marginBottom: 9,
    padding: 10,
    borderRadius: 18,
    gap: 12,
  },

  historyCover: {
    width: 55,
    height: 55,
    borderRadius: 12,
  },

  historyArtist: {
    color: COLORS.textSecondary,
    fontSize: 12,
    marginTop: 3,
  },

  date: {
    color: '#9562C7',
    fontSize: 10,
    marginTop: 4,
  },

  about: {
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    marginHorizontal: 16,
    padding: 22,
    borderRadius: 24,
    gap: 12,
  },

  aboutIcon: {
    width: 65,
    height: 65,
    borderRadius: 22,
    backgroundColor: '#E5D2FA',
    alignItems: 'center',
    justifyContent: 'center',
  },

  aboutTitle: {
    color: COLORS.text,
    fontSize: 23,
    fontWeight: '900',
  },

  aboutSlogan: {
    color: '#9562C7',
    fontSize: 14,
    fontWeight: '700',
  },

  aboutText: {
    color: COLORS.textSecondary,
    fontSize: 13,
    lineHeight: 21,
    textAlign: 'center',
  },

  techRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: 8,
  },

  techTag: {
    backgroundColor: '#EDE1FF',
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 20,
  },

  techText: {
    color: '#7651A6',
    fontSize: 11,
    fontWeight: '700',
  },

  reset: {
    margin: 16,
    marginTop: 24,
  },

  footer: {
    color: '#9562C7',
    fontSize: 12,
    textAlign: 'center',
    padding: 20,
  },
});