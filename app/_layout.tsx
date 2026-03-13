import { useEffect } from 'react';
import { DefaultTheme, ThemeProvider } from '@react-navigation/native';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useFonts } from 'expo-font';
import * as SplashScreen from 'expo-splash-screen';
import 'react-native-reanimated';

import { Orbitron_700Bold, Orbitron_900Black } from '@expo-google-fonts/orbitron';
import { RobotoMono_400Regular, RobotoMono_700Bold } from '@expo-google-fonts/roboto-mono';

import { useThemeStore } from '@/stores/themeStore';

SplashScreen.preventAutoHideAsync();

export const unstable_settings = {
  anchor: '(tabs)',
};

export default function RootLayout() {
  const { mode, colors } = useThemeStore();

  const [fontsLoaded] = useFonts({
    Orbitron_700Bold,
    Orbitron_900Black,
    RobotoMono_400Regular,
    RobotoMono_700Bold,
  });

  useEffect(() => {
    if (fontsLoaded) {
      SplashScreen.hideAsync();
    }
  }, [fontsLoaded]);

  if (!fontsLoaded) return null;

  const navTheme = {
    ...DefaultTheme,
    colors: {
      ...DefaultTheme.colors,
      background: colors.background,
      card: colors.panel,
      text: colors.text,
      border: colors.borderMuted,
      primary: colors.accent,
      notification: colors.accent,
    },
  };

  return (
    <ThemeProvider value={navTheme}>
      <Stack
        screenOptions={{
          headerStyle:      { backgroundColor: colors.panel },
          headerTintColor:  colors.accent,
          headerTitleStyle: { fontFamily: 'Orbitron_700Bold' },
          contentStyle:     { backgroundColor: colors.background },
        }}>
        <Stack.Screen name="(tabs)"   options={{ headerShown: false }} />
        <Stack.Screen name="(auth)"   options={{ headerShown: false }} />
        <Stack.Screen name="quiz"     options={{ headerShown: false }} />
        <Stack.Screen name="results"  options={{ headerShown: false }} />
        <Stack.Screen
          name="modal"
          options={{
            presentation:    'modal',
            title:           'SYNC_NODE',
            headerStyle:     { backgroundColor: colors.panel },
            headerTintColor: colors.accent,
          }}
        />
      </Stack>
      <StatusBar
        style={mode === 'dark' ? 'light' : 'dark'}
        backgroundColor={colors.background}
      />
    </ThemeProvider>
  );
}
