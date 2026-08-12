import React from 'react';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { ThemeProvider } from '@/theme/ThemeProvider';
import { RootNavigator } from '@/navigation/RootNavigator';
import '../global.css';

/**
 * App root. Provider order matters:
 *   SafeAreaProvider -> ThemeProvider (syncs NativeWind color scheme) -> navigation.
 */
const App: React.FC = () => (
  <SafeAreaProvider>
    <ThemeProvider>
      <RootNavigator />
    </ThemeProvider>
  </SafeAreaProvider>
);

export default App;
