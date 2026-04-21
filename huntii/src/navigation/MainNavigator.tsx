// src/navigation/MainNavigator.tsx

import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { MainTabParamList, MainStackParamList } from '../types';
import { DiscoverScreen } from '../screens/main/DiscoverScreen';
import { MatchesScreen } from '../screens/main/MatchesScreen';
import { ProfileScreen } from '../screens/main/ProfileScreen';
import { SettingsScreen } from '../screens/main/SettingsScreen';
import { ChatScreen } from '../screens/main/ChatScreen';
import { MatchRevealScreen } from '../screens/shared/MatchRevealScreen';
import { SelfieScreen } from '../screens/shared/SelfieScreen';
import { SearchScreen } from '../screens/shared/SearchScreen';
import { SubscriptionScreen } from '../screens/shared/SubscriptionScreen';
import { NotificationsScreen } from '../screens/shared/NotificationsScreen';
import { ReportUserScreen } from '../screens/shared/ReportUserScreen';
import { WhoViewedScreen } from '../screens/shared/WhoViewedScreen';
import { EditProfileScreen } from '../screens/main/EditProfileScreen';
import { colors } from '../theme/colors';
import { useMatches } from '../hooks/useMatches';

const Tab = createBottomTabNavigator<MainTabParamList>();
const Stack = createNativeStackNavigator<MainStackParamList>();

// Icônes onglets
const TabIcon = ({ icon, label, focused, badge }: {
  icon: string; label: string; focused: boolean; badge?: number;
}) => (
  <View style={tabStyles.wrap}>
    <View style={tabStyles.iconWrap}>
      <Text style={[tabStyles.icon, focused && tabStyles.iconActive]}>{icon}</Text>
      {!!badge && badge > 0 && (
        <View style={tabStyles.badge}>
          <Text style={tabStyles.badgeText}>{badge > 9 ? '9+' : badge}</Text>
        </View>
      )}
    </View>
    <Text style={[tabStyles.label, focused && tabStyles.labelActive]}>{label}</Text>
  </View>
);

// Bottom tabs
const MainTabs = () => {
  const { totalUnread } = useMatches();
  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarShowLabel: false,
        tabBarStyle: tabStyles.tabBar,
      }}
    >
      <Tab.Screen
        name="Discover"
        component={DiscoverScreen}
        options={{ tabBarIcon: ({ focused }) => <TabIcon icon="🔍" label="Explorer" focused={focused} /> }}
      />
      <Tab.Screen
        name="Matches"
        component={MatchesScreen}
        options={{ tabBarIcon: ({ focused }) => <TabIcon icon="💞" label="Matchs" focused={focused} badge={totalUnread} /> }}
      />
      <Tab.Screen
        name="Profile"
        component={ProfileScreen}
        options={{ tabBarIcon: ({ focused }) => <TabIcon icon="👤" label="Profil" focused={focused} /> }}
      />
      <Tab.Screen
        name="Settings"
        component={SettingsScreen}
        options={{ tabBarIcon: ({ focused }) => <TabIcon icon="⚙️" label="Réglages" focused={focused} /> }}
      />
    </Tab.Navigator>
  );
};

// Stack principal (tabs + écrans modaux)
export const MainNavigator = () => (
  <Stack.Navigator screenOptions={{ headerShown: false }}>
    <Stack.Screen name="MainTabs" component={MainTabs} />
    <Stack.Screen name="Chat" component={ChatScreen} options={{ animation: 'slide_from_right' }} />
    <Stack.Screen name="MatchReveal" component={MatchRevealScreen} options={{ animation: 'fade' }} />
    <Stack.Screen name="Selfie" component={SelfieScreen} options={{ animation: 'slide_from_bottom' }} />
    <Stack.Screen name="Search" component={SearchScreen} options={{ animation: 'slide_from_bottom' }} />
    <Stack.Screen name="Subscription" component={SubscriptionScreen} options={{ animation: 'slide_from_bottom' }} />
    <Stack.Screen name="Notifications" component={NotificationsScreen} options={{ animation: 'slide_from_right' }} />
    <Stack.Screen name="ReportUser" component={ReportUserScreen} options={{ animation: 'slide_from_bottom' }} />
    <Stack.Screen name="WhoViewed" component={WhoViewedScreen} options={{ animation: 'slide_from_right' }} />
    <Stack.Screen name="EditProfile" component={EditProfileScreen} options={{ animation: 'slide_from_right' }} />
  </Stack.Navigator>
);

const tabStyles = StyleSheet.create({
  tabBar: {
    backgroundColor: colors.white,
    borderTopColor: colors.border,
    borderTopWidth: 1,
    height: 72,
    paddingBottom: 8,
  },
  wrap: { alignItems: 'center', gap: 3 },
  iconWrap: { position: 'relative' },
  icon: { fontSize: 22, opacity: 0.4 },
  iconActive: { opacity: 1 },
  label: { fontSize: 10, color: colors.textMuted, fontWeight: '500' },
  labelActive: { color: colors.primary },
  badge: {
    position: 'absolute', top: -4, right: -8,
    backgroundColor: colors.primary, borderRadius: 10,
    minWidth: 16, height: 16, alignItems: 'center', justifyContent: 'center',
    paddingHorizontal: 3, borderWidth: 1.5, borderColor: colors.white,
  },
  badgeText: { color: colors.white, fontSize: 9, fontWeight: '700' },
});
