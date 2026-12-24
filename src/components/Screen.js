import { Ionicons } from '@expo/vector-icons';
import { StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { COLORS, MAX_WIDTH, SPACING } from '../constants/theme';
import { goBack } from '../utils/navigation';
import IconButton from './IconButton';
import MiniPlayer from './MiniPlayer';

// Ortak ekran iskeleti. Stack ekranlarında geri başlığı ve Mini Player gösterir.
export default function Screen({ children, title, back, right, miniPlayer, backIcon = 'chevron-back' }) {
  return (
    <SafeAreaView style={styles.safe} edges={back ? ['top', 'bottom', 'left', 'right'] : ['top', 'left', 'right']}>
      <View style={styles.content}>
        {back ? (
          <View style={styles.header}>
            <IconButton name={backIcon} label="Go back" onPress={goBack} />
            <Text style={styles.title} numberOfLines={1}>
              {title}
            </Text>
            <View style={styles.right}>{right}</View>
          </View>
        ) : null}
        <View style={styles.body}>{children}</View>
        {miniPlayer ? <MiniPlayer /> : null}
      </View>
    </SafeAreaView>
  );
}

export function StorageWarning() {
  return (
    <View style={styles.warning}>
      <Ionicons name="warning-outline" size={18} color={COLORS.error} />
      <Text style={styles.warningText}>Your saved data could not be loaded.</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.background },
  content: { flex: 1, width: '100%', maxWidth: MAX_WIDTH, alignSelf: 'center' },
  body: { flex: 1 },
  header: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: SPACING.sm },
  title: { flex: 1, color: COLORS.text, fontSize: 17, fontWeight: '700', textAlign: 'center' },
  right: { minWidth: 44, alignItems: 'flex-end' },
  warning: { flexDirection: 'row', gap: SPACING.sm, padding: SPACING.md, alignItems: 'center' },
  warningText: { color: COLORS.error },
});
