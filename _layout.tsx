import { Tabs } from 'expo-router';

export default function RootLayout() {
  return (
    <Tabs screenOptions={{ 
      headerShown: false,
      tabBarActiveTintColor: '#ff4444',
      tabBarInactiveTintColor: '#888',
      tabBarStyle: { backgroundColor: '#1a1a1a', borderTopWidth: 0 }
    }}>
      <Tabs.Screen name="index" options={{ title: '🎮 Play Game' }} />
      <Tabs.Screen name="explore" options={{ title: '🚀 Explore' }} />
    </Tabs>
  );
}

