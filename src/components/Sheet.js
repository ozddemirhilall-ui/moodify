import { Modal, Pressable, StyleSheet, View } from 'react-native';
import { COLORS, MAX_WIDTH, RADIUS, SPACING } from '../constants/theme';

// Alttan açılan ortak pencere. Alert.alert web'de butonlu çalışmadığı için Modal kullanılır.
export default function Sheet({ visible, onClose, children }) {
  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <View style={styles.root}>
        <Pressable style={styles.backdrop} onPress={onClose} accessibilityLabel="Close" />
        <View style={styles.sheet}>{children}</View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, justifyContent: 'flex-end' },
  backdrop: { ...StyleSheet.absoluteFill, backgroundColor: 'rgba(0,0,0,0.65)' },
  sheet: {
    width: '100%',
    maxWidth: MAX_WIDTH,
    maxHeight: '75%',
    alignSelf: 'center',
    backgroundColor: COLORS.card,
    borderTopLeftRadius: RADIUS.lg,
    borderTopRightRadius: RADIUS.lg,
    padding: SPACING.lg,
    paddingBottom: SPACING.xl,
    gap: SPACING.md,
  },
});
