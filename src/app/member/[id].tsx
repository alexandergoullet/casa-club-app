// Full member profile: photo with a sheet over it. Play with me, or move on to the next member.

import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { StatusBar } from 'expo-status-bar';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Avatar, Button, IconButton, T } from '@/ui';
import { color, font } from '@/theme';
import { MEMBERS } from '@/data';
import { useStore } from '@/store';
import { MatchModal, usePlay } from '@/screens/Match';

export default function MemberProfile() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { set } = useStore();
  const m = MEMBERS.find((x) => x.id === id);
  const done = () => {
    set((st) => ({ idx: st.idx + 1 }));
    router.back();
  };
  const { play, match, close } = usePlay(done);

  if (!m) {
    return (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
        <T>This member isn’t available.</T>
      </View>
    );
  }

  const stats: [string, string | number][] = [['Handicap', m.hcp], ['Rounds / yr', m.rounds], ['Member since', m.since]];

  return (
    <View style={{ flex: 1, backgroundColor: color.ink }}>
      <StatusBar style="light" />
      <ScrollView contentContainerStyle={{ paddingBottom: 120 }}>
        <View style={{ height: 420 }}>
          <Image source={m.photo} style={StyleSheet.absoluteFill} contentFit="cover" />
          <LinearGradient colors={['rgba(22,32,27,.4)', 'transparent', 'rgba(22,32,27,.6)']} style={StyleSheet.absoluteFill} />
          <View style={{ position: 'absolute', alignSelf: 'center', top: 150 }}>
            <Avatar initials={m.initials} tone={m.tone} size={96} ring="rgba(236,238,233,.6)" />
          </View>
        </View>
        <View style={styles.sheet}>
          <View style={styles.grabber} />
          <T v="display">{m.name}</T>
          <T style={{ color: color.muted, marginTop: 4 }}>{m.work} · {m.city}</T>

          <View style={styles.stats}>
            {stats.map(([k, v], i) => (
              <View key={k} style={[{ flex: 1, paddingVertical: 12, alignItems: 'center' }, i > 0 && { borderLeftWidth: 1, borderLeftColor: color.border }]}>
                <T v="label" style={{ fontSize: 9.5 }}>{k}</T>
                <Text style={{ fontFamily: font.serifLight, fontSize: 24, color: color.ink, marginTop: 4 }}>{v}</Text>
              </View>
            ))}
          </View>

          <Block label="About me"><T style={{ lineHeight: 23 }}>{m.about}</T></Block>
          <Block label="Favourite round, ever"><T v="italic" style={{ fontSize: 19 }}>“{m.round}”</T></Block>
          <Block label="Clubs">
            <T v="bodyMedium">{m.club}</T>
            <T v="small" style={{ color: m.hosts ? color.gold : color.muted, marginTop: 2 }}>{m.hostNote}</T>
          </Block>
          <Block label="Mutual connections"><T>{m.mutual}</T></Block>
        </View>
      </ScrollView>

      <View style={{ position: 'absolute', top: insets.top + 8, left: 16 }}>
        <IconButton name="back" label="Back" dark onPress={() => router.back()} />
      </View>

      <View style={[styles.actions, { paddingBottom: insets.bottom + 14 }]}>
        <Button label="Play with me" style={{ flex: 1 }} onPress={() => play(m)} />
        <IconButton name="arrow" label="Next member" size={52} onPress={done} />
      </View>

      <MatchModal match={match} onClose={close} onDone={done} />
    </View>
  );
}

function Block({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <View style={{ marginTop: 26 }}>
      <T v="label" style={{ marginBottom: 8 }}>{label}</T>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  sheet: { marginTop: -28, backgroundColor: color.fog, borderTopLeftRadius: 28, borderTopRightRadius: 28, padding: 24, minHeight: 500 },
  grabber: { alignSelf: 'center', width: 40, height: 4, borderRadius: 2, backgroundColor: color.rule, marginBottom: 18 },
  stats: { flexDirection: 'row', marginTop: 22, backgroundColor: color.paper, borderRadius: 18, borderWidth: 1, borderColor: color.border },
  actions: {
    position: 'absolute', left: 0, right: 0, bottom: 0, flexDirection: 'row', gap: 12, alignItems: 'center',
    paddingHorizontal: 22, paddingTop: 12, backgroundColor: 'rgba(236,238,233,.96)', borderTopWidth: 1, borderTopColor: color.border,
  },
});
