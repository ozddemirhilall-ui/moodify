import { StyleSheet, Text } from 'react-native';
import { COLORS } from '../constants/theme';
import Button from './Button';
import Sheet from './Sheet';

// Geri alınamayan işlemler için onay penceresi
export default function ConfirmDialog({ visible, title, message, confirmTitle, onConfirm, onCancel }) {
  return (
    <Sheet visible={visible} onClose={onCancel}>
      <Text style={styles.title}>{title}</Text>
      <Text style={styles.message}>{message}</Text>
      <Button title={confirmTitle} variant="danger" onPress={onConfirm} />
      <Button title="Cancel" variant="outline" onPress={onCancel} />
    </Sheet>
  );
}

const styles = StyleSheet.create({
  title: { color: COLORS.text, fontSize: 18, fontWeight: '800' },
  message: { color: COLORS.textSecondary, lineHeight: 20 },
});
