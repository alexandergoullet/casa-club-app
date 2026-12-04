// Preview: your own Discover card, as members see it.

import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { T } from '@/ui';
import { color, font, radius, shadow } from '@/theme';
import { useStore } from '@/store';

export default function Preview() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { me, photos } = useStore();
  const line = [me.work, me.city].filter(Boolean).join(' · ') || 'Add your work and city';

  return (
    <View style={{ flex: 1, backgroundColor: color.fog, paddingTop: insets.top, paddingBottom: insets.bottom + 16 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 22, height: 52 }}>
        <T v="label">How members see you</T>
        <Pressable onPress={() => router.back()} hitSlop={10}><T v="bodyMedium" style={{ color: color.gold }}>Done</T></Pressable>
      </View>
      <View style={[styles.card, shadow.lifted, { backgroundColor: photos[0] ?? color.inkSoft }]}>
        <View style={{ flexDirection: 'row', gap: 5, margin: 14 }}>
          {photos.map((_, i) => <View key={i} style={{ flex: 1, height: 3, borderRadius: 2, backgroundColor: i === 0 ? color.fog : 'rgba(236,238,233,.4)' }} />)}
        </View>
        {me.hosting && (
          <View style={{ alignSelf: 'flex-start', marginLeft: 14, backgroundColor: color.goldLight, borderRadius: 999, paddingHorizontal: 11, paddingVertical: 5 }}>
            <Text style={{ fontFamily: font.sansMedium, fontSize: 12, color: color.ink }}>Hosts guests</Text>
          </View>
        )}
        <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
          <Text style={{ fontFamily: font.serifLight, fontSize: 80, color: 'rgba(236,238,233,.85)' }}>{me.name.charAt(0)}</Text>
        </View>
        <View style={styles.panel}>
          <View style={{ flexDirection: 'row', alignItems: 'baseline', justifyContent: 'space-between' }}>
            <Text style={{ fontFamily: font.serifLight, fontSize: 28, color: color.fog }}>{me.name}</Text>
            <Text style={{ fontFamily: font.monoMedium, fontSize: 11, letterSpacing: 1.2, color: color.goldLight }}>HCP {me.hcp}</Text>
          </View>
          <Text style={{ fontFamily: font.sans, fontSize: 14, color: 'rgba(236,238,233,.75)' }}>{line}</Text>
          <Text numberOfLines={3} style={{ fontFamily: font.sans, fontSize: 14, lineHeight: 20, color: color.fog, marginTop: 10 }}>{me.about || 'Your About me will show here.'}</Text>
          <Text style={{ fontFamily: font.mono, fontSize: 10.5, color: 'rgba(236,238,233,.6)', marginTop: 12 }}>{me.club || 'Your home club will show here.'}</Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { flex: 1, marginHorizontal: 16, borderRadius: radius.discover, overflow: 'hidden' },
  panel: { margin: 10, backgroundColor: 'rgba(22,32,27,.92)', borderRadius: 18, padding: 16 },
});
