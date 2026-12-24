import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';

import {
  FlatList,
  Image,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import { COLORS } from '../constants/theme';

export default function SongCarousel({
  songs,
  size = 140,
}) {
  return (
    <FlatList
      horizontal
      data={songs}
      keyExtractor={(item) => item.id}
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.list}
      renderItem={({ item }) => (
        <Pressable
          style={[
            styles.card,
            { width: size + 16 },
          ]}
          accessibilityRole="button"
          accessibilityLabel={item.title}
          onPress={() =>
            router.push({
              pathname: '/song/[id]',
              params: { id: item.id },
            })
          }
        >
          <View>
            <Image
              source={item.cover}
              style={[
                styles.cover,
                {
                  width: size,
                  height: size,
                },
              ]}
            />

            <View style={styles.playIcon}>
              <Ionicons
                name="play"
                size={18}
                color="#7651A6"
              />
            </View>
          </View>

          <Text
            style={styles.title}
            numberOfLines={1}
          >
            {item.title}
          </Text>

          <Text
            style={styles.artist}
            numberOfLines={1}
          >
            {item.artist}
          </Text>
        </Pressable>
      )}
    />
  );
}

const styles = StyleSheet.create({
  list: {
    paddingHorizontal: 20,
    paddingVertical: 8,
    gap: 12,
  },

  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 22,
    padding: 8,
    borderWidth: 1,
    borderColor: COLORS.border,
  },

  cover: {
    borderRadius: 16,
    backgroundColor: '#E5D2FA',
  },

  playIcon: {
    position: 'absolute',
    bottom: 8,
    right: 8,
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },

  title: {
    fontSize: 14,
    fontWeight: '800',
    color: COLORS.text,
    marginTop: 10,
    paddingHorizontal: 4,
  },

  artist: {
    fontSize: 12,
    color: COLORS.textSecondary,
    marginTop: 4,
    marginBottom: 6,
    paddingHorizontal: 4,
  },
});