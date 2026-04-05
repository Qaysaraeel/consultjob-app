import { Tabs } from 'expo-router';
import { Platform, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

type IoniconsName = React.ComponentProps<typeof Ionicons>['name'];

const TABS: {
  name: string;
  label: string;
  icon: IoniconsName;
  iconActive: IoniconsName;
}[] = [
  { name: 'index',  label: 'Beranda', icon: 'home-outline',           iconActive: 'home' },
  { name: 'karir',  label: 'Karir',   icon: 'briefcase-outline',      iconActive: 'briefcase' },
  { name: 'cv',     label: 'CV',      icon: 'document-text-outline',  iconActive: 'document-text' },
  { name: 'pesan',  label: 'Pesan',   icon: 'chatbubble-outline',     iconActive: 'chatbubble' },
  { name: 'profil', label: 'Profil',  icon: 'person-outline',         iconActive: 'person' },
];

export default function MainLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarStyle: {
          backgroundColor: '#fff',
          borderTopWidth: StyleSheet.hairlineWidth,
          borderTopColor: '#E5E5EA',
          height: Platform.OS === 'ios' ? 88 : 75,
          paddingBottom: Platform.OS === 'ios' ? 24 : 16,
          paddingTop: 8,
          elevation: 8,
          shadowColor: '#000',
          shadowOpacity: 0.06,
          shadowRadius: 10,
          shadowOffset: { width: 0, height: -2 },
        },
        tabBarActiveTintColor: '#0a7ea4',
        tabBarInactiveTintColor: '#C7C7CC',
        tabBarLabelStyle: {
          fontSize: 10,
          fontWeight: '500',
        },
        tabBarIconStyle: {
          marginBottom: 0,
        },
      }}
    >
      {TABS.map(tab => (
        <Tabs.Screen
          key={tab.name}
          name={tab.name}
          options={{
            title: tab.label,
            tabBarIcon: ({ focused, color }) => (
              <Ionicons
                name={focused ? tab.iconActive : tab.icon}
                size={20}
                color={color}
              />
            ),
          }}
        />
      ))}
    </Tabs>
  );
}
