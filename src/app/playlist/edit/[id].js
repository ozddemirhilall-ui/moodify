import { useLocalSearchParams } from 'expo-router';
import EmptyState from '../../../components/EmptyState';
import PlaylistForm from '../../../components/PlaylistForm';
import Screen from '../../../components/Screen';
import { useLibraryStore } from '../../../store/useLibraryStore';
import { goBack } from '../../../utils/navigation';

export default function EditPlaylistScreen() {
  const { id } = useLocalSearchParams();
  const playlist = useLibraryStore((s) => s.playlists.find((p) => p.id === id));
  const updatePlaylist = useLibraryStore((s) => s.updatePlaylist);

  if (!playlist) {
    return (
      <Screen back title="Edit Playlist">
        <EmptyState icon="alert-circle-outline" title="Playlist not found" actionTitle="Go back" onAction={goBack} />
      </Screen>
    );
  }

  return (
    <Screen back title="Edit Playlist">
      <PlaylistForm
        key={playlist.id}
        initial={playlist}
        currentId={playlist.id}
        submitTitle="Save changes"
        onSubmit={(values) => {
          updatePlaylist(playlist.id, values);
          goBack();
        }}
      />
    </Screen>
  );
}
