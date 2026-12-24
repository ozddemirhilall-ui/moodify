import { router, useLocalSearchParams } from 'expo-router';
import PlaylistForm from '../../components/PlaylistForm';
import Screen from '../../components/Screen';
import { useLibraryStore } from '../../store/useLibraryStore';
import { getSong } from '../../store/useMusicStore';

export default function CreatePlaylistScreen() {
  // songId gelirse yeni listeye o şarkı da eklenir
  const { songId } = useLocalSearchParams();
  const createPlaylist = useLibraryStore((s) => s.createPlaylist);
  const addToPlaylist = useLibraryStore((s) => s.addToPlaylist);

  const submit = (values) => {
    const id = createPlaylist(values);
    if (songId && getSong(songId)) addToPlaylist(id, songId);
    // replace: geri tuşu forma değil bir önceki ekrana döner
    router.replace({ pathname: '/playlist/[id]', params: { id } });
  };

  return (
    <Screen back title="Create Playlist">
      <PlaylistForm submitTitle="Create playlist" onSubmit={submit} />
    </Screen>
  );
}
