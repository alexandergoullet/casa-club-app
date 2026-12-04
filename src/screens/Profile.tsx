// Your profile: photo, Edit profile + Preview, % complete with the next tip, stats, settings.

import { Pressable, ScrollView, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Button, Card, Icon, T } from '@/ui';
import { color, font } from '@/theme';
import { useStore } from '@/store';

export function useCompleteness() {
  const { me, photos } = useStore();
  const checks: [string, string][] = [
    [me.work, 'Add what you do'], [me.city, 'Add your city'], [me.club, 'Add your home club'],
    [me.about, 'Write your About me. Members read it first'], [me.round, 'Share your favourite round'],
    [photos.length >= 3 ? 'y' : '', 'Add at least 3 photos'],
  ];
  const done = checks.filter((c) => c[0]).length;
  return { pct: Math.round(40 + (60 * done) / checks.length), tip: checks.find((c) => !c[0])?.[1], complete: done === checks.length };
}

export default function Profile() {
  const router = useRouter();
  const { me, photos, chats, rounds, flash } = useStore();
  const { pct, tip, complete } = useCompleteness();
  const line = [me.work, me.city].filter(Boolean).join(' · ') || 'Add your work and city';

  const settings: [string, string, (() => void) | undefined][] = [
    ['Edit photos', photos.length + ' of 6', () => router.push('/photos')],
    ['Home club', me.club || 'Add your club', () => router.push('/edit-profile')],
    ['Hosting', me.hosting ? 'Open to members' : 'Off', () => router.push('/edit-profile')],
    ['Invite a friend', '3 left', () => flash('Invites arrive with the backend.')],
    ['Hide me from', 'Contacts', undefined],
    ['Membership', 'Price to be set', undefined],
  ];

  return (
    <ScrollView contentContainerStyle={{ padding: 22, paddingBottom: 40 }}>
      <View style={{ alignItems: 'center' }}>
        <Pressable onPress={() => router.push('/photos')} accessibilityLabel="Edit photos">
          <View style={{ width: 108, height: 108, borderRadius: 54, backgroundColor: photos[0] ?? color.muted, alignItems: 'center', justifyContent: 'center', borderWidth: 2, borderColor: color.straw }}>
            <Text style={{ fontFamily: font.serifLight, fontSize: 42, color: color.fog }}>{me.name.charAt(0)}</Text>
          </View>
          <View style={{ position: 'absolute', right: 0, bottom: 2, width: 34, height: 34, borderRadius: 17, backgroundColor: color.ink, alignItems: 'center', justifyContent: 'center', borderWidth: 2, borderColor: color.fog }}>
            <Icon name="camera" size={16} stroke={color.fog} />
          </View>
        </Pressable>
        <T v="display" style={{ marginTop: 14 }}>{me.name}</T>
        <T v="small">{line}</T>
        <T v="mono" style={{ color: color.gold, marginTop: 6 }}>MEMBER NO. 0412</T>
      </View>

      <View style={{ flexDirection: 'row', gap: 10, marginTop: 20 }}>
        <Button label="Edit profile" style={{ flex: 1 }} onPress={() => router.push('/edit-profile')} />
        <Button label="Preview" kind="secondary" style={{ flex: 1 }} onPress={() => router.push('/preview')} />
      </View>

      {!complete && (
        <Card style={{ marginTop: 16 }}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
            <T v="bodyMedium">Profile {pct}% complete</T>
            <Pressable onPress={() => router.push('/edit-profile')}><T v="bodyMedium" style={{ color: color.gold }}>Finish</T></Pressable>
          </View>
          <View style={{ height: 6, borderRadius: 3, backgroundColor: color.fog, marginTop: 10, overflow: 'hidden' }}>
            <View style={{ width: `${pct}%`, height: 6, backgroundColor: color.straw }} />
          </View>
          {tip && <T v="small" style={{ marginTop: 10 }}>Next: {tip}.</T>}
        </Card>
      )}

      <View style={{ flexDirection: 'row', marginTop: 16, gap: 10 }}>
        {[[12 + chats.length, 'Connections'], [rounds.length, 'Rounds played'], [3, 'Invites left']].map(([n, l]) => (
          <Card key={l} style={{ flex: 1, alignItems: 'center', paddingVertical: 14 }}>
            <Text style={{ fontFamily: font.serifLight, fontSize: 28, color: color.ink }}>{n}</Text>
            <T v="small">{l}</T>
          </Card>
        ))}
      </View>

      <Card style={{ padding: 0, marginTop: 16 }}>
        {settings.map(([label, value, go], i) => (
          <Pressable key={label} onPress={go} disabled={!go} style={[{ flexDirection: 'row', alignItems: 'center', padding: 16, gap: 8 }, i > 0 && { borderTopWidth: 1, borderTopColor: color.fog }]}>
            <T style={{ flex: 1 }}>{label}</T>
            <T v="small">{value}</T>
            <Icon name="chevron" size={16} stroke={color.faint} />
          </Pressable>
        ))}
      </Card>

      <T v="small" style={{ marginTop: 18, textAlign: 'center', paddingHorizontal: 10 }}>
        Screenshots of profiles are not allowed. Anyone who shares members’ details outside the club loses their membership.
      </T>
    </ScrollView>
  );
}
