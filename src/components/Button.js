import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { Pressable, StyleSheet, Text } from 'react-native';
import { COLORS, RADIUS, SPACING } from '../constants/theme';

export default function Button({
  title,
  icon,
  onPress,
  variant = 'primary',
  style,
}) {
  const color =
    variant === 'danger' ? COLORS.error : COLORS.text;

  const inner = (
    <>
      {icon ? (
        <Ionicons name={icon} size={20} color={color} />
      ) : null}

      <Text style={[styles.text, { color }]}>
        {title}
      </Text>
    </>
  );

  return (
    <Pressable
      onPress={onPress}
      accessibilityLabel={title}
      accessibilityRole="button"
      style={({ pressed }) => [
        pressed && styles.pressed,
        style,
      ]}
    >
      {variant === 'primary' ? (
        <LinearGradient
          colors={['#E5D2FA', '#FFC8DD']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.base}
        >
          {inner}
        </LinearGradient>
      ) : (
        <LinearGradient
          colors={['transparent', 'transparent']}
          style={[
            styles.base,
            styles.outline,
            variant === 'danger' && {
              borderColor: COLORS.error,
            },
          ]}
        >
          {inner}
        </LinearGradient>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    minHeight: 48,
    borderRadius: RADIUS.pill,
    paddingHorizontal: SPACING.lg,
    flexDirection: 'row',
    gap: SPACING.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },

  outline: {
    borderWidth: 1,
    borderColor: COLORS.border,
  },

  text: {
    fontSize: 15,
    fontWeight: '700',
  },

  pressed: {
    opacity: 0.75,
  },
});