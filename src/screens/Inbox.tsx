// Messages: new connections in a row, conversations below.

import { Pressable, ScrollView, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Avatar, Card, T } from '@/ui';
import { color, font } from '@/theme';
import { person } from '@/data';
import { useStore } from '@/store';

export default function Inbox() {
  const router = useRouter();
  const { chats, log } = useStore();
  const open = (id: string) => router.push({ pathname: '/chat/[id]', params: { id } });

  return (
    <ScrollView contentContainerStyle={{ padding: 22, paddingBottom: 40 }}>
      <T v="display">Connections</T>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginTop: 18 }} contentContainerStyle={{ gap: 16 }}>
        {chats.map((id) => {
          const p = person(id);
          const fresh = !(log[id] ?? []).length;
          return (
            <Pressable key={id} onPress={() => open(id)} style={{ alignItems: 'center', gap: 6 }}>
              <Avatar initials={p.initials} tone={p.tone} size={58} ring={fresh ? color.straw : color.rule} />
              <T v="small" style={{ color: color.ink }}>{p.first}</T>
            </Pressable>
          );
        })}
      </ScrollView>

      <Card style={{ padding: 0, marginTop: 22 }}>
        {chats.map((id, i) => {
          const p = person(id);
          const l = log[id] ?? [];
          return (
            <Pressable key={id} onPress={() => open(id)} style={[{ flexDirection: 'row', alignItems: 'center', gap: 12, padding: 14 }, i > 0 && { borderTopWidth: 1, borderTopColor: color.fog }]}>
              <Avatar initials={p.initials} tone={p.tone} size={48} />
              <View style={{ flex: 1 }}>
                <T v="bodyMedium">{p.name}</T>
                <T v="small" lines={1}>{l.length ? l[l.length - 1].text : 'New connection. Say hello.'}</T>
              </View>
              <Text style={{ fontFamily: font.mono, fontSize: 10.5, color: l.length ? color.muted : color.gold }}>{l.length ? '10:42' : 'NEW'}</Text>
            </Pressable>
          );
        })}
      </Card>
    </ScrollView>
  );
}
