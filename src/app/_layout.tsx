import { useEffect } from 'react';
import { View } from 'react-native';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useFonts } from 'expo-font';
import * as SplashScreen from 'expo-splash-screen';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { Newsreader_300Light, Newsreader_300Light_Italic, Newsreader_400Regular } from '@expo-google-fonts/newsreader';
import { InstrumentSans_400Regular, InstrumentSans_500Medium, InstrumentSans_600SemiBold } from '@expo-google-fonts/instrument-sans';
import { IBMPlexMono_400Regular, IBMPlexMono_500Medium } from '@expo-google-fonts/ibm-plex-mono';
import { StoreProvider, useStore } from '@/store';
import { Toast } from '@/ui';
import { color } from '@/theme';

SplashScreen.preventAutoHideAsync();

function ToastLayer() {
  const { toast } = useStore();
  return <Toast text={toast} />;
}

export default function RootLayout() {
  const [loaded, error] = useFonts({
    Newsreader_300Light, Newsreader_300Light_Italic, Newsreader_400Regular,
    InstrumentSans_400Regular, InstrumentSans_500Medium, InstrumentSans_600SemiBold,
    IBMPlexMono_400Regular, IBMPlexMono_500Medium,
  });

  useEffect(() => {
    if (loaded || error) SplashScreen.hideAsync();
  }, [loaded, error]);

  if (!loaded && !error) return null;

  return (
    <SafeAreaProvider>
      <StoreProvider>
        <View style={{ flex: 1, backgroundColor: color.fog }}>
          <StatusBar style="auto" />
          <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: color.fog } }}>
            <Stack.Screen name="index" options={{ animation: 'fade' }} />
            <Stack.Screen name="home" options={{ animation: 'fade', gestureEnabled: false }} />
            <Stack.Screen name="approved" options={{ animation: 'fade', gestureEnabled: false }} />
          </Stack>
          <ToastLayer />
        </View>
      </StoreProvider>
    </SafeAreaProvider>
  );
}
