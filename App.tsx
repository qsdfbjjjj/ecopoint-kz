import { StatusBar } from 'expo-status-bar';
import React, { useEffect } from 'react';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { Provider } from 'react-redux';
import { ThemeProvider, useTheme } from './src/context/ThemeContext';
import RootNavigator from './src/navigation/RootNavigator';
import { storage } from './src/services/storage';
import { startPersistence, store } from './src/store';
import { hydrate } from './src/store/ecoSlice';

function AppContent() {
  const { isDark } = useTheme();
  return (
    <>
      <StatusBar style={isDark ? 'light' : 'dark'} />
      <RootNavigator />
    </>
  );
}

export default function App() {
  // Восстановление истории и записей на акции из AsyncStorage,
  // затем включение автосохранения
  useEffect(() => {
    let unsubscribe: (() => void) | undefined;
    storage.loadEcoData().then((data) => {
      store.dispatch(hydrate(data));
      unsubscribe = startPersistence();
    });
    return () => unsubscribe?.();
  }, []);

  return (
    <Provider store={store}>
      <SafeAreaProvider>
        <ThemeProvider>
          <AppContent />
        </ThemeProvider>
      </SafeAreaProvider>
    </Provider>
  );
}
