import { Tabs } from 'expo-router';
import type { ColorValue } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { tabs } from '@/content/tabs';
import { colors, fonts, Icon, type IconName } from '@/ui';

/** Tall enough for the icon and label. The phone's bottom inset is added to it. */
const TAB_BAR_HEIGHT = 62;

const tabOptions = (name: IconName, title: string) => ({
  title,
  tabBarIcon: ({ color }: { color: ColorValue }) => <Icon name={name} color={color} />,
});

export default function TabLayout() {
  const { bottom } = useSafeAreaInsets();
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.textMuted,
        tabBarLabelStyle: { fontFamily: fonts.bold, fontSize: 12, lineHeight: 16 },
        tabBarStyle: {
          backgroundColor: colors.surface,
          borderTopColor: colors.border,
          height: TAB_BAR_HEIGHT + bottom,
        },
      }}>
      <Tabs.Screen name="index" options={tabOptions('home', tabs.home.label)} />
      <Tabs.Screen name="month" options={tabOptions('month', tabs.month.label)} />
      <Tabs.Screen name="wealth" options={tabOptions('wealth', tabs.wealth.label)} />
      <Tabs.Screen name="freedom" options={tabOptions('freedom', tabs.freedom.label)} />
    </Tabs>
  );
}
