import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import { SONGS } from '../data/songs';

export const useMusicStore = create(
  persist(
    (set) => ({
      songs: SONGS,
      onlineSongs: [],

      saveOnlineSong: (song) =>
        set((state) => {
          if (!song || !song.id) return state;

          const onlineSongs = [
            song,
            ...state.onlineSongs.filter(
              (item) => item.id !== song.id
            ),
          ];

          return {
            onlineSongs,
            songs: [...SONGS, ...onlineSongs],
          };
        }),
    }),

    {
      name: 'moodify-online-music',

      storage: createJSONStorage(
        () => AsyncStorage
      ),

      partialize: (state) => ({
        onlineSongs: state.onlineSongs,
      }),

      merge: (persisted, current) => {
        const onlineSongs =
          persisted?.onlineSongs || [];

        return {
          ...current,
          onlineSongs,
          songs: [...SONS, ...onlineSongs],
        };
      },
    }
  )
);

export const getSong = (id) =>
  useMusicStore
    .getState()
    .songs.find((song) => song.id === id);

export const useSong = (id) =>
  useMusicStore((state) =>
    state.songs.find((song) => song.id === id)
  );