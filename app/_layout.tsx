import { DarkTheme, DefaultTheme, ThemeProvider } from '@react-navigation/native';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { View } from 'react-native';
import 'react-native-reanimated';

import { AppLoader } from '@/components/AppLoader';
import { Colors } from '@/constants/colors';
import { TasksProvider, useTasks } from '@/context/TasksContext';
import { useColorScheme } from '@/hooks/use-color-scheme';

export const unstable_settings = {
  anchor: '(tabs)',
};

function RootNavigator() {
  const colorScheme = useColorScheme();
  const { loading, ready } = useTasks();

  return (
    <View style={{ flex: 1 }}>
      <ThemeProvider value={colorScheme === 'dark' ? DarkTheme : DefaultTheme}>
        <Stack
          screenOptions={{
            headerStyle: { backgroundColor: Colors.surface },
            headerTintColor: Colors.primary,
            headerTitleStyle: { fontWeight: '700', color: Colors.text },
            headerShadowVisible: false,
            contentStyle: { backgroundColor: Colors.background },
          }}>
          <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
          <Stack.Screen
            name="add-task"
            options={{ presentation: 'modal', title: 'New Task', headerBackTitle: 'Back' }}
          />
          <Stack.Screen name="task/[id]" options={{ title: 'Task Details' }} />
        </Stack>
        <StatusBar style="light" />
      </ThemeProvider>
      <AppLoader visible={loading || !ready} />
    </View>
  );
}

export default function RootLayout() {
  return (
    <TasksProvider>
      <RootNavigator />
    </TasksProvider>
  );
}
