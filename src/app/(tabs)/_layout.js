import { Ionicons } from '@expo/vector-icons';
import { BottomTabBar, Tabs } from 'expo-router/js-tabs';
import { StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import MiniPlayer from '../../components/MiniPlayer';
import { COLORS } from '../../constants/theme';

const TABS = [
  {
    name: 'index',
    title: 'Home',
    icon: 'home',
  },
  {
    name: 'explore',
    title: 'Explore',
    icon: 'search',
  },
  {
    name: 'library',
    title: 'Library',
    icon: 'library',
  },
  {
    name: 'profile',
    title: 'Profile',
    icon: 'person',
  },
];

export default function TabsLayout() {
  const insets = useSafeAreaInsets();

  return (
    <Tabs
      tabBar={(props) => (
        <View style={styles.bottomArea}>
          <MiniPlayer />

          <BottomTabBar {...props} />
        </View>
      )}

      screenOptions={{
        headerShown: false,

        sceneStyle: {
          backgroundColor: COLORS.background,
        },

        tabBarActiveTintColor: '#7651A6',

        tabBarInactiveTintColor: '#998AA1',

        tabBarLabelStyle: {
          fontSize: 11,
          fontWeight: '700',
          marginTop: 4,
        },

        tabBarStyle: {
          backgroundColor: '#FFFFFF',
          borderTopWidth: 1,
          borderTopColor: '#EADFEB',
          borderTopLeftRadius: 25,
          borderTopRightRadius: 25,
          height: 70 + insets.bottom,
          paddingTop: 8,
          paddingBottom: 8 + insets.bottom,
          elevation: 0,
          shadowOpacity: 0,
        },
      }}
    >
      {TABS.map((tab) => (
        <Tabs.Screen
          key={tab.name}
          name={tab.name}

          options={{
            title: tab.title,

            tabBarIcon: ({ color, focused }) => (
              <View
                style={[
                  styles.iconContainer,
                  focused && styles.activeIcon,
                ]}
              >
                <Ionicons
                  name={
                    focused
                      ? tab.icon
                      : `${tab.icon}-outline`
                  }
                  size={23}
                  color={color}
                />
              </View>
            ),
          }}
        />
      ))}
    </Tabs>
  );
}

const styles = StyleSheet.create({
  bottomArea: {
    backgroundColor: COLORS.background,
  },

  iconContainer: {
    width: 52,
    height: 34,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },

  activeIcon: {
    backgroundColor: '#E5D2FA',
  },
});