import React, { useEffect } from 'react';
import { StatusBar } from 'react-native';
import { colorScheme } from 'nativewind';
import { useUIStore } from '@/store/uiStore';

/**
 * Bridges our uiStore theme to NativeWind's color scheme so all `dark:` variants
 * react to the in-app toggle (not the OS setting). Also keeps the native status
 * bar in sync. Wrap the app once near the root.
 */
export const ThemeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const theme = useUIStore((s) => s.theme);

  useEffect(() => {
    colorScheme.set(theme);
  }, [theme]);

  return (
    <>
      <StatusBar barStyle={theme === 'dark' ? 'light-content' : 'dark-content'} />
      {children}
    </>
  );
};
