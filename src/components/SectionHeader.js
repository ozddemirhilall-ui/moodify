import { Ionicons } from '@expo/vector-icons';

import {
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import { COLORS } from '../constants/theme';

export default function SectionHeader({
  title,
  actionTitle,
  onAction,
}) {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>
        {title}
      </Text>

      {actionTitle && onAction ? (
        <Pressable
          style={styles.action}
          onPress={onAction}
        >
          <Text style={styles.actionText}>
            {actionTitle}
          </Text>

          <Ionicons
            name="chevron-forward"
            size={15}
            color={COLORS.primary}
          />
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    marginTop: 28,
    marginBottom: 12,
  },

  title: {
    flex: 1,
    fontSize: 22,
    fontWeight: '800',
    letterSpacing: -0.5,
    color: COLORS.text,
  },

  action: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
  },

  actionText: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.primary,
  },
});