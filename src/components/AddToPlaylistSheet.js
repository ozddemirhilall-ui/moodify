import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { FlatList, Pressable, StyleSheet, Text } from 'react-native';
import { COLORS, SPACING } from '../constants/theme';
import { useLibraryStore } from '../store/useLibraryStore';
import Button from './Button';
import Sheet from './Sheet';

// Song Details ve Now Playing ekranlarının ortak "listeye ekle" penceresi
export default function AddToPlaylistSheet({ songId, visible, onClose }) {
  const playlists = useLibraryStore((s) => s.playlists);
  const addToPlaylist = useLibraryStore((s) => s.addToPlaylist);
  const removeFromPlaylist = useLibraryStore((s) => s.removeFromPlaylist);

  const createNew = () => {
    onClose();
    router.push({ pathname: '/playlist/create', params: { songId } });
  };

  return (
    <Sheet visible={visible} onClose={onClose}>
      <Text style={styles.heading}>Add to playlist</Text>
      <FlatList
        data={playlists}
        keyExtractor={(item) => item.id}
        style={styles.list}
        ListEmptyComponent={<Text style={styles.empty}>You have no playlists yet.</Text>}
        renderItem={({ item }) => {
          const added = item.songIds.includes(songId);
          return (
            <Pressable
              style={styles.row}
              accessibilityRole="checkbox"
              accessibilityState={{ checked: added }}
              onPress={() => (added ? removeFromPlaylist(item.id, songId) : addToPlaylist(item.id, songId))}
            >
              <Text style={styles.name} numberOfLines={1}>
                {item.name}
              </Text>
              <Ionicons
                name={added ? 'checkmark-circle' : 'add-circle-outline'}
                size={26}
                color={added ? COLORS.success : COLORS.textSecondary}
              />
            </Pressable>
          );
        }}
      />
      <Button title="New playlist" icon="add" onPress={createNew} />
      <Button title="Done" variant="outline" onPress={onClose} />
    </Sheet>
  );
}

const styles = StyleSheet.create({
  heading: { color: COLORS.text, fontSize: 18, fontWeight: '800' },
  list: { flexGrow: 0 },
  row: { minHeight: 48, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: SPACING.md },
  name: { flex: 1, color: COLORS.text, fontSize: 16 },
  empty: { color: COLORS.textSecondary },
});
