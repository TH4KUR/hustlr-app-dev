import {
  Inter_100Thin,
  Inter_200ExtraLight,
  Inter_300Light,
  Inter_400Regular,
  Inter_500Medium,
  Inter_600SemiBold,
  Inter_700Bold,
  Inter_800ExtraBold,
  Inter_900Black,
} from '@expo-google-fonts/inter';
import { DarkTheme, DefaultTheme, ThemeProvider } from '@react-navigation/native';
import { useFonts } from 'expo-font';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import 'react-native-reanimated';
import '../global.css';

import { useColorScheme } from '@/hooks/use-color-scheme';


SplashScreen.preventAutoHideAsync();



export default function RootLayout() {
  const colorScheme = useColorScheme();
  
  const [loaded, error] = useFonts({
    'palatino': require('../assets/fonts/palatino.ttf'),
    'palatino-light': require('../assets/fonts/palatino/fonnts.com-Palatino-LT-Light.ttf'),
    'palatino-light-italic': require('../assets/fonts/palatino/fonnts.com-Palatino-LT-Light-Italic.ttf'),
    'palatino-roman': require('../assets/fonts/palatino/fonnts.com-Palatino-LT-Roman.ttf'),
    'palatino-italic': require('../assets/fonts/palatino/fonnts.com-Palatino-LT-Italic.ttf'),
    'palatino-medium': require('../assets/fonts/palatino/fonnts.com-Palatino-LT-Medium.ttf'),
    'palatino-medium-italic': require('../assets/fonts/palatino/fonnts.com-Palatino-LT-Medium-Italic.ttf'),
    'palatino-bold': require('../assets/fonts/palatino/fonnts.com-Palatino-LT-Bold.ttf'),
    'palatino-bold-italic': require('../assets/fonts/palatino/fonnts.com-Palatino-LT-Bold-Italic.ttf'),
    'palatino-black': require('../assets/fonts/palatino/fonnts.com-Palatino-LT-Black.ttf'),
    'palatino-black-italic': require('../assets/fonts/palatino/fonnts.com-Palatino-LT-Black-Italic.ttf'),
    Inter_100Thin,
    Inter_200ExtraLight,
    Inter_300Light,
    Inter_400Regular,
    Inter_500Medium,
    Inter_600SemiBold,
    Inter_700Bold,
    Inter_800ExtraBold,
    Inter_900Black,
  });

  useEffect(() => {
    if (error) throw error;
  }, [error]);

  useEffect(() => {
    if (loaded) {
      SplashScreen.hideAsync();
    }
  }, [loaded]);

  if (!loaded) {
    return null;
  }

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <ThemeProvider value={colorScheme === 'dark' ? DarkTheme : DefaultTheme}>
        <Stack screenOptions={{ headerShown: false }}>
          <Stack.Screen name="index" />
          <Stack.Screen name="welcome" />
          <Stack.Screen name="loading" />
          <Stack.Screen name="auth" />
          <Stack.Screen name="(main)" />
        </Stack>
        <StatusBar style="auto" />
      </ThemeProvider>
    </GestureHandlerRootView>
  );
}
