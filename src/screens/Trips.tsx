// Trips: "Playing away". Your trips, and members travelling soon who you can offer to host.

import { Pressable, ScrollView, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Avatar, AvatarStack, Button, Card, T } from '@/ui';
import { color, font } from '@/theme';
import { DESTINATIONS, TRAVELLING, person } from '@/data';
import { useStore } from '@/store';

export default function Trips() {
  const router = useRouter();
  const { myTrips, offered, set, flash } = useStore();

  return (
    <ScrollView contentContainerStyle={{ padding: 22, paddingBottom: 40 }}>
      <T v="display">Playing away</T>
      <T v="small" style={{ marginTop: 6 }}>Say where you’ll be. Members there can offer to host you.</T>
      <Button label="Add a trip" style={{ marginTop: 18 }} onPress={() => router.push('/add-trip')} />

      <T v="label" style={{ marginTop: 30, marginBottom: 10 }}>Your trips</T>
      <View style={{ gap: 12 }}>
        {myTrips.map((t, i) => {
          const hosts = (DESTINATIONS.find((d) => d.city === t.city)?.hosts ?? []).map(person);
          return (
            <Card key={i}>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                <T v="title" style={{ fontSize: 26 }}>{t.city}</T>
                <View style={{ borderWidth: 1, borderColor: color.rule, borderRadius: 999, paddingHorizontal: 9, paddingVertical: 3 }}>
                  <T v="mono" style={{ fontSize: 9.5 }}>{t.vis === 'all' ? 'ALL MEMBERS' : 'CONNECTIONS'}</T>
                </View>
              </View>
              <T v="small" style={{ marginTop: 2 }}>{(t.to ? t.from + ' to ' + t.to : t.from) + ' · ' + t.country}</T>
              <T style={{ marginTop: 10 }}>{t.wants.length ? t.wants.join(' · ') : 'Just letting members know'}</T>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 14, paddingTop: 12, borderTopWidth: 1, borderTopColor: color.fog }}>
                {hosts.length > 0 && <AvatarStack people={hosts} />}
                <Text style={{ fontFamily: font.sansMedium, fontSize: 13, color: hosts.length ? color.gold : color.muted }}>
                  {hosts.length ? hosts.length + (hosts.length === 1 ? ' member there can host' : ' members there can host') : 'No hosts there yet'}
                </Text>
              </View>
            </Card>
          );
        })}
      </View>

      <T v="label" style={{ marginTop: 30, marginBottom: 10 }}>Members travelling soon</T>
      <Card style={{ padding: 0 }}>
        {TRAVELLING.map((t, i) => {
          const p = person(t.id);
          const done = !!offered[t.id];
          return (
            <View key={t.id} style={[{ flexDirection: 'row', alignItems: 'center', gap: 12, padding: 14 }, i > 0 && { borderTopWidth: 1, borderTopColor: color.fog }]}>
              <Pressable onPress={() => router.push({ pathname: '/member/[id]', params: { id: t.id } })}>
                <Avatar initials={p.initials} tone={p.tone} />
              </Pressable>
              <View style={{ flex: 1 }}>
                <T v="bodyMedium">{p.name}</T>
                <T v="small">from {t.from}</T>
                <T v="small" style={{ color: color.ink }}>{t.to} · {t.when}</T>
              </View>
              <Button
                small
                kind={done ? 'primary' : 'secondary'}
                label={done ? 'Offered' : 'Offer to host'}
                onPress={() => {
                  if (done) return;
                  set((s) => ({ offered: { ...s.offered, [t.id]: true } }));
                  flash('We’ve let ' + p.first + ' know you can host.');
                }}
              />
            </View>
          );
        })}
      </Card>
    </ScrollView>
  );
}
