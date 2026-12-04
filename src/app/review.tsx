import { View } from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Button, T } from '@/ui';
import { color } from '@/theme';
import { useStore } from '@/store';

export default function Review() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { me, invited } = useStore();
  return (
    <View style={{ flex: 1, backgroundColor: color.fog, padding: 28, paddingTop: insets.top + 60, paddingBottom: insets.bottom + 24 }}>
      <T v="label" style={{ color: color.gold }}>Application received</T>
      <T v="display" style={{ marginTop: 18 }}>
        With the <T v="display" style={{ fontFamily: 'Newsreader_300Light_Italic' }}>committee</T>.
      </T>
      <T style={{ marginTop: 18, color: color.muted }}>
        Thank you, {me.name}. Every application is read by people, not a formula. We’ll let you know personally.
      </T>
      <View style={{ marginTop: 28, borderTopWidth: 1, borderTopColor: color.rule, paddingTop: 18 }}>
        <T>
          {invited
            ? 'You were invited by a member, so your application goes straight to the front.'
            : 'You’re number 412 on the waitlist. A member’s introduction moves you up.'}
        </T>
      </View>
      <View style={{ flex: 1 }} />
      {__DEV__ && <Button kind="secondary" label="Preview: skip to approval" onPress={() => router.replace('/approved')} />}
    </View>
  );
}
