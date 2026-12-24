import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

const HISTORY_LIMIT = 100;

const initialData = {
  username: 'Music Lover',
  favorites: [], // şarkı ID'leri
  playlists: [], // { id, name, description, songIds, createdAt }
  history: [], // { songId, playedAt } — en yeni başta
  playCounts: {}, // { songId: sayı } — geçmiş kırpılsa da istatistik doğru kalır
};

const updatePlaylistById = (playlists, id, change) => playlists.map((p) => (p.id === id ? { ...p, ...change(p) } : p));

// Kullanıcının kalıcı verileri (AsyncStorage + persist)
export const useLibraryStore = create(
  persist(
    (set) => ({
      ...initialData,
      hydrated: false,
      storageError: false,

      setUsername: (username) => set({ username: username.trim() }),

      toggleFavorite: (songId) =>
        set((s) => ({
          favorites: s.favorites.includes(songId)
            ? s.favorites.filter((id) => id !== songId)
            : [songId, ...s.favorites],
        })),

      // CREATE
      createPlaylist: ({ name, description }) => {
        const playlist = {
          id: `pl-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
          name: name.trim(),
          description: description.trim(),
          songIds: [],
          createdAt: Date.now(),
        };
        set((s) => ({ playlists: [playlist, ...s.playlists] }));
        return playlist.id;
      },
      // UPDATE
      updatePlaylist: (id, { name, description }) =>
        set((s) => ({
          playlists: updatePlaylistById(s.playlists, id, () => ({
            name: name.trim(),
            description: description.trim(),
          })),
        })),
      // DELETE
      deletePlaylist: (id) => set((s) => ({ playlists: s.playlists.filter((p) => p.id !== id) })),

      addToPlaylist: (playlistId, songId) =>
        set((s) => ({
          playlists: updatePlaylistById(s.playlists, playlistId, (p) => ({
            songIds: p.songIds.includes(songId) ? p.songIds : [...p.songIds, songId],
          })),
        })),
      removeFromPlaylist: (playlistId, songId) =>
        set((s) => ({
          playlists: updatePlaylistById(s.playlists, playlistId, (p) => ({
            songIds: p.songIds.filter((id) => id !== songId),
          })),
        })),

      recordPlay: (songId) =>
        set((s) => ({
          history: [{ songId, playedAt: Date.now() }, ...s.history].slice(0, HISTORY_LIMIT),
          playCounts: { ...s.playCounts, [songId]: (s.playCounts[songId] || 0) + 1 },
        })),
      clearHistory: () => set({ history: [], playCounts: {} }),
      resetData: () => set({ ...initialData }),
    }),
    {
      name: 'moodify-library',
      version: 1,
      storage: createJSONStorage(() => AsyncStorage),
      partialize: ({ username, favorites, playlists, history, playCounts }) => ({
        username,
        favorites,
        playlists,
        history,
        playCounts,
      }),
      onRehydrateStorage: () => (state, error) => {
        // Okuma hatasında da uygulama açılır, kullanıcıya uyarı gösterilir
        queueMicrotask(() => useLibraryStore.setState({ hydrated: true, storageError: Boolean(error) }));
      },
    }
  )
);

// En son dinlenen benzersiz şarkı ID'leri
export const recentSongIds = (history) => [...new Set(history.map((h) => h.songId))];
