// Edit profile: photos strip, basics, handicap stepper, hosting switch, About me (300), favourite round.

import { useState } from 'react';
import { Pressable, Text, TextInput, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Screen, TopBar } from '@/chrome';
import { Button, Card, Field, Section, Stepper, Switch, T } from '@/ui';
import { color, font } from '@/theme';
import { useStore } from '@/store';

export default function EditProfile() {
  const router = useRouter();
  const { me, photos, set, flash } = useStore();
  const [ed, setEd] = useState(me);
  const up = (o: Partial<typeof ed>) => setEd({ ...ed, ...o });

  const save = () => {
    set({ me: { ...ed, name: ed.name.trim() || me.name } });
    flash('Profile saved.');
    router.back();
  };

  const row = (label: string, value: string, onChange: (v: string) => void, i: number) => (
    <View key={label} style={[{ flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16 }, i > 0 && { borderTopWidth: 1, borderTopColor: color.fog }]}>
      <T style={{ width: 96, color: color.muted }}>{label}</T>
      <TextInput value={value} onChangeText={onChange} placeholder={'Add ' + label.toLowerCase()} placeholderTextColor={color.faint}
        style={{ flex: 1, height: 50, fontFamily: font.sans, fontSize: 15, color: color.ink }} />
    </View>
  );

  return (
    <Screen
      bar={
        <TopBar
          title="EDIT PROFILE"
          left={<Pressable onPress={() => router.back()} hitSlop={10}><T style={{ color: color.muted }}>Cancel</T></Pressable>}
          right={<Pressable onPress={save} hitSlop={10}><T v="bodyMedium" style={{ color: color.gold }}>Save</T></Pressable>}
        />
      }
      footer={<Button label="Save changes" onPress={save} />}>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
        <T v="label">Photos</T>
        <Pressable onPress={() => router.push('/photos')}><T v="bodyMedium" style={{ color: color.gold }}>Edit photos</T></Pressable>
      </View>
      <View style={{ flexDirection: 'row', gap: 8 }}>
        {Array.from({ length: 6 }).map((_, i) => (
          <Pressable key={i} onPress={() => router.push('/photos')} accessibilityLabel={photos[i] ? 'Photo ' + (i + 1) : 'Add a photo'}
            style={{
              flex: 1, aspectRatio: 0.8, borderRadius: 10, alignItems: 'center', justifyContent: 'center',
              backgroundColor: photos[i] ?? 'transparent', borderWidth: photos[i] ? (i === 0 ? 2 : 0) : 1,
              borderColor: i === 0 && photos[i] ? color.straw : color.rule, borderStyle: photos[i] ? 'solid' : 'dashed',
            }}>
            <Text style={{ fontFamily: font.serifLight, color: photos[i] ? color.fog : color.muted, fontSize: 16 }}>{photos[i] ? 'A' : '+'}</Text>
          </Pressable>
        ))}
      </View>

      <Section label="The basics">
        <Card style={{ padding: 0 }}>
          {row('Name', ed.name, (v) => up({ name: v }), 0)}
          {row('Work', ed.work, (v) => up({ work: v }), 1)}
          {row('City', ed.city, (v) => up({ city: v }), 2)}
          {row('Home club', ed.club, (v) => up({ club: v }), 3)}
        </Card>
      </Section>

      <Section label="Your game">
        <Card style={{ padding: 0 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', padding: 14, paddingHorizontal: 16 }}>
            <T style={{ flex: 1 }}>Handicap</T>
            <Stepper label="handicap" value={ed.hcp} min={0} max={54} onChange={(n) => up({ hcp: n })} />
          </View>
          <View style={{ flexDirection: 'row', alignItems: 'center', padding: 16, borderTopWidth: 1, borderTopColor: color.fog, gap: 12 }}>
            <View style={{ flex: 1 }}>
              <T>Open to hosting</T>
              <T v="small">Show a “Hosts guests” badge on your card</T>
            </View>
            <Switch label="Open to hosting" on={ed.hosting} onPress={() => up({ hosting: !ed.hosting })} />
          </View>
        </Card>
      </Section>

      <Section label={'About me · ' + ed.about.length + '/300'}>
        <Field label="" value={ed.about} onChangeText={(v) => up({ about: v.slice(0, 300) })} multiline placeholder="What should members know about you?" />
      </Section>
      <Section label="Your favourite round, ever" style={{ marginTop: 6 }}>
        <Field label="" value={ed.round} onChangeText={(v) => up({ round: v })} multiline placeholder="Where, who with, and why it stayed with you" />
      </Section>
    </Screen>
  );
}
