import AsyncStorage from '@react-native-async-storage/async-storage';
import { createAudioPlayer, setAudioModeAsync } from 'expo-audio';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { buildOrder, neighbour } from '../utils/queue';
import { useLibraryStore } from './useLibraryStore';
import { getSong } from './useMusicStore';

/*
 * Tüm uygulamada TEK bir AudioPlayer vardır. Şarkı değişince player.replace()
 * ile kaynak değiştirilir; böylece iki ses aynı anda çalamaz. Player bir
 * component'e bağlı olmadığı için ekran değişince müzik kesilmez.
 */
let player = null;
let playRecorded = false; // bu dinleme geçmişe yazıldı mı?
let finishHandled = false; // "şarkı bitti" olayı bir kez işlensin
let loadTimer = null;

const LOAD_TIMEOUT_MS = 10000;
const ERROR_MESSAGE = 'This track could not be played. Please try again.';

function fail() {
  clearTimeout(loadTimer);
  player?.pause();
  usePlayerStore.setState({ isLoading: false, isPlaying: false, error: ERROR_MESSAGE });
}

function handleStatus(status) {
  const { currentId, repeat, isLoading } = usePlayerStore.getState();
  if (!currentId) return;
  if (status.error) {
    fail();
    return;
  }

  if (status.didJustFinish) {
    if (finishHandled) return;
    finishHandled = true;
    if (repeat === 'one') {
      playRecorded = false;
      finishHandled = false;
      player.seekTo(0).then(() => player.play()).catch(fail);
    } else {
      usePlayerStore.getState().next(true);
    }
    return;
  }

  const patch = { isPlaying: status.playing, position: status.currentTime || 0 };
  if (status.duration > 0) patch.duration = status.duration;
  if (isLoading && status.isLoaded) {
    clearTimeout(loadTimer);
    patch.isLoading = false;
  }
  usePlayerStore.setState(patch);

  if (status.playing) finishHandled = false;
  // Yalnızca ses gerçekten ilerlediğinde dinleme sayılır
  if (status.playing && status.currentTime > 0.5 && !playRecorded) {
    playRecorded = true;
    useLibraryStore.getState().recordPlay(currentId);
  }
}

function getPlayer() {
  if (!player) {
    player = createAudioPlayer(null, { updateInterval: 250 });
    player.addListener('playbackStatusUpdate', handleStatus);
    setAudioModeAsync({ playsInSilentMode: true, interruptionMode: 'doNotMix' }).catch(() => {});
  }
  return player;
}

function load(songId) {
  const song = getSong(songId);
  if (!song) return;
  clearTimeout(loadTimer);
  playRecorded = false;
  finishHandled = false;
  usePlayerStore.setState({
    currentId: songId,
    position: 0,
    duration: song.duration,
    isLoading: true,
    isPlaying: true,
    error: null,
  });
  try {
    const audio = getPlayer();
    audio.replace(song.audio);
    audio.play();
    loadTimer = setTimeout(() => {
      if (usePlayerStore.getState().isLoading) fail();
    }, LOAD_TIMEOUT_MS);
  } catch {
    fail();
  }
}

export const usePlayerStore = create(
  persist(
    (set, get) => ({
      currentId: null,
      queue: [], // listenin özgün sırası
      order: [], // gerçek çalma sırası (shuffle açıksa karışık)
      isPlaying: false,
      isLoading: false,
      position: 0,
      duration: 0,
      error: null,
      shuffle: false,
      repeat: 'off', // 'off' | 'all' | 'one'

      // Bir listeden şarkı başlatır; aynı şarkı açıksa baştan almaz
      playSong: (songId, queueIds) => {
        const queue = queueIds?.includes(songId) ? queueIds : [songId];
        set({ queue, order: buildOrder(queue, songId, get().shuffle) });
        if (get().currentId === songId && !get().error) {
          if (!get().isPlaying) get().toggle();
        } else {
          load(songId);
        }
      },

      toggle: () => {
        const { currentId, isPlaying, error, position, duration } = get();
        if (!currentId) return;
        if (error) {
          load(currentId);
          return;
        }
        try {
          const audio = getPlayer();
          if (isPlaying) {
            audio.pause();
            set({ isPlaying: false });
          } else {
            set({ isPlaying: true });
            // Sona gelmiş şarkı yeniden başlatılır
            if (duration > 0 && position >= duration - 0.3) {
              playRecorded = false;
              audio.seekTo(0).then(() => audio.play()).catch(fail);
            } else {
              audio.play();
            }
          }
        } catch {
          fail();
        }
      },

      // auto = şarkı kendiliğinden bitti
      next: (auto = false) => {
        const { order, currentId, repeat } = get();
        const nextId = neighbour(order, currentId, 1, !auto || repeat === 'all');
        if (nextId && nextId !== currentId) {
          load(nextId);
        } else if (nextId) {
          // Sırada tek şarkı var: başa sar
          playRecorded = false;
          get().seek(0);
          if (!auto) return;
          getPlayer().play();
        } else {
          player?.pause();
          set({ isPlaying: false, position: get().duration });
        }
      },

      // İlk 3 saniyeden sonra "önceki", şarkıyı başa sarar
      previous: () => {
        const { order, currentId, position, repeat } = get();
        const previousId = neighbour(order, currentId, -1, repeat === 'all');
        if (position > 3 || !previousId || previousId === currentId) get().seek(0);
        else load(previousId);
      },

      seek: (seconds) => {
        if (!player || !get().currentId || get().error) return;
        const target = Math.max(0, Math.min(seconds, get().duration));
        finishHandled = false;
        set({ position: target });
        player.seekTo(target).catch(fail);
      },

      toggleShuffle: () => {
        const { shuffle, queue, currentId } = get();
        set({ shuffle: !shuffle, order: buildOrder(queue, currentId, !shuffle) });
      },

      cycleRepeat: () => set((s) => ({ repeat: { off: 'all', all: 'one', one: 'off' }[s.repeat] })),

      stop: () => {
        clearTimeout(loadTimer);
        player?.pause();
        set({ currentId: null, queue: [], order: [], isPlaying: false, isLoading: false, position: 0, error: null });
      },
    }),
    {
      name: 'moodify-player',
      storage: createJSONStorage(() => AsyncStorage),
      // Yalnızca tercihler saklanır
      partialize: ({ shuffle, repeat }) => ({ shuffle, repeat }),
    }
  )
);
