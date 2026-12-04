// Rounds: history list and a floating "Log a round" button. No stats card or chart (Alexander's call).

import { ScrollView, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { AvatarStack, Button, Card, T } from '@/ui';
import { color, font, shadow } from '@/theme';
import { COURSES, person } from '@/data';
import { useStore } from '@/store';

export default function Rounds() {
  const router = useRouter();
  const { rounds } = useStore();

  return (
    <View style={{ flex: 1 }}>
      <ScrollView contentContainerStyle={{ padding: 22, paddingBottom: 110 }}>
        <T v="display">Your rounds</T>
        <T v="label" style={{ marginTop: 24, marginBottom: 10 }}>History</T>
        <View style={{ gap: 10 }}>
          {rounds.map((r, i) => {
            const [day, mon] = r.date.split(' ');
            const ppl = r.with.map(person);
            const place = COURSES.find((c) => c.name === r.course)?.place ?? '';
            const d = r.score - r.par;
            return (
              <Card key={i} style={{ flexDirection: 'row', gap: 14 }}>
                <View style={{ width: 40, alignItems: 'center' }}>
                  <Text style={{ fontFamily: font.serifLight, fontSize: 26, color: color.ink }}>{day}</Text>
                  <T v="mono" style={{ fontSize: 9.5 }}>{(mon ?? '').toUpperCase()}</T>
                </View>
                <View style={{ flex: 1 }}>
                  <View style={{ flexDirection: 'row', justifyContent: 'space-between', gap: 8 }}>
                    <T v="bodyMedium" style={{ flex: 1 }}>{r.course}</T>
                    <Text style={{ fontFamily: font.serifLight, fontSize: 26, color: color.ink }}>{r.score}</Text>
                  </View>
                  <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                    <T v="small">{place}</T>
                    <T v="mono" style={{ color: color.gold }}>{d === 0 ? 'LEVEL PAR' : d > 0 ? '+' + d : String(d)}</T>
                  </View>
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 10 }}>
                    {ppl.length > 0 && <AvatarStack people={ppl} size={22} />}
                    <T v="small">{ppl.length ? 'with ' + ppl.map((p) => p.first).join(', ') : 'Solo round'}</T>
                  </View>
                  {r.pending && <T v="small" style={{ color: color.gold, marginTop: 6 }}>Awaiting confirmation</T>}
                </View>
              </Card>
            );
          })}
        </View>
      </ScrollView>
      <View style={[{ position: 'absolute', right: 20, bottom: 18 }, shadow.lifted]}>
        <Button label="+  Log a round" onPress={() => router.push('/log-round')} style={{ paddingHorizontal: 22, borderRadius: 999 }} />
      </View>
    </View>
  );
}
