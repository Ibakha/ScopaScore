import { useColorScheme } from 'react-native';
import { Stack } from 'expo-router';
import { DatabaseProvider } from '../db/context';
import { Colors } from '../constants/Colors';

function AppStack() {
  const scheme = useColorScheme();
  const c = Colors[scheme === 'dark' ? 'dark' : 'light'];

  return (
    <Stack
      screenOptions={{
        headerStyle: { backgroundColor: c.headerBg },
        headerTintColor: c.headerTint,
        headerTitleStyle: { fontWeight: 'bold' },
        contentStyle: { backgroundColor: c.background },
      }}
    >
      <Stack.Screen name="index" options={{ headerShown: false }} />
      <Stack.Screen name="new-game" options={{ title: 'New Game' }} />
      <Stack.Screen name="history" options={{ title: 'History' }} />
      <Stack.Screen name="rules" options={{ title: 'Rules' }} />
      <Stack.Screen name="primiera" options={{ title: 'Primiera Calculator' }} />
      <Stack.Screen name="game/[id]" options={{ title: 'Scoreboard' }} />
      <Stack.Screen name="game/[id]/round" options={{ title: 'Add Round' }} />
    </Stack>
  );
}

export default function RootLayout() {
  return (
    <DatabaseProvider>
      <AppStack />
    </DatabaseProvider>
  );
}
