import { Ionicons } from '@expo/vector-icons';
import { StyleSheet, Text, View } from 'react-native';
import { COLORS, SPACING } from '../constants/theme';
import Button from './Button';

export default function EmptyState({ icon = 'musical-notes-outline', title, message, actionTitle, onAction }) {
  return (
    <View style={styles.box}>
      <Ionicons name={icon} size={48} color={COLORS.accent} />
      <Text style={styles.title}>{title}</Text>
      {message ? <Text style={styles.message}>{message}</Text> : null}
      {actionTitle ? <Button title={actionTitle} onPress={onAction} style={styles.button} /> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  box: { alignItems: 'center', justifyContent: 'center', padding: SPACING.xl, gap: SPACING.sm },
  title: { color: COLORS.text, fontSize: 18, fontWeight: '700', textAlign: 'center' },
  message: { color: COLORS.textSecondary, textAlign: 'center', lineHeight: 20 },
  button: { marginTop: SPACING.md },
});
