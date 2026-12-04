import { StyleSheet, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { StatusBar } from 'expo-status-bar';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Button, T } from '@/ui';
import { color, font } from '@/theme';
import { useStore } from '@/store';

export default function Approved() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { me, set } = useStore();
  return (
    <View style={{ flex: 1, padding: 28, paddingTop: insets.top + 80, paddingBottom: insets.bottom + 24 }}>
      <StatusBar style="light" />
      <LinearGradient colors={['#1E2D25', color.ink]} style={StyleSheet.absoluteFill} />
      <T v="label" style={{ color: color.goldLight }}>Membership no. 0412</T>
      <T v="display" style={{ color: color.fog, marginTop: 18, fontSize: 46, lineHeight: 50 }}>
        Welcome <T v="display" style={{ fontFamily: font.serifItalic, color: color.goldLight, fontSize: 46 }}>home</T>, {me.name}.
      </T>
      <T style={{ color: 'rgba(236,238,233,.75)', marginTop: 20 }}>
        Your membership has been approved. Three house rules: be discreet, be on time, and leave every course better than you found it.
      </T>
      <View style={{ flex: 1 }} />
      <Button
        kind="gold"
        label="Enter the club"
        onPress={() => {
          set({ tab: 'discover' });
          router.replace('/home');
        }}
      />
    </View>
  );
}
