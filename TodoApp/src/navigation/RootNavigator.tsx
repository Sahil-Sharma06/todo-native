import React from 'react';
import { View, ActivityIndicator } from 'react-native';
import { NavigationContainer, DefaultTheme, DarkTheme } from '@react-navigation/native';
import { AuthStack } from './AuthStack';
import { MainStack } from './MainStack';
import { useAuthStore } from '@/store/authStore';
import { useUIStore } from '@/store/uiStore';

/**
 * Chooses which stack to show based on auth state. Waits for the persisted
 * session to hydrate first so we don't flash the login screen for returning
 * users. Navigation theme is synced to the in-app theme.
 */
export const RootNavigator: React.FC = () => {
  const accessToken = useAuthStore((s) => s.accessToken);
  const hydrated = useAuthStore((s) => s.hydrated);
  const theme = useUIStore((s) => s.theme);

  if (!hydrated) {
    return (
      <View className="flex-1 items-center justify-center bg-neutral-100 dark:bg-black">
        <ActivityIndicator />
      </View>
    );
  }

  return (
    <NavigationContainer theme={theme === 'dark' ? DarkTheme : DefaultTheme}>
      {accessToken ? <MainStack /> : <AuthStack />}
    </NavigationContainer>
  );
};
