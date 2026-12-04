// Add a trip: destination search, range calendar (arrival then departure), what you're looking for, visibility, note.

import { useState } from 'react';
import { Pressable, TextInput, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Screen, TopBar } from '@/chrome';
import { Button, Calendar, Card, Chip, Field, Icon, Section, T } from '@/ui';
import { color, font } from '@/theme';
import { DESTINATIONS, WANTS } from '@/data';
import { fmt, nights } from '@/dates';
import { useStore } from '@/store';

export default function AddTrip() {
  const router = useRouter();
  const { set, flash } = useStore();
  const [city, setCity] = useState('');
  const [picked, setPicked] = useState(false);
  const [from, setFrom] = useState<string | null>(null);
  const [to, setTo] = useState<string | null>(null);
  const [wants, setWants] = useState<string[]>(['A round with a member']);
  const [vis, setVis] = useState<'all' | 'conn'>('all');
  const [note, setNote] = useState('');

  const q = city.trim().toLowerCase();
  const hits = q && !picked ? DESTINATIONS.filter((d) => (d.city + ' ' + d.country).toLowerCase().includes(q)).slice(0, 5) : [];
  const dest = picked ? DESTINATIONS.find((d) => d.city === city) : undefined;

  const pickDay = (k: string) => {
    if (!from || to || k < from) { setFrom(k); setTo(null); }
    else if (k === from) setTo(null);
    else setTo(k);
  };
  const summary = !from ? 'Pick your dates' : !to ? fmt(from) + ' → ?' : fmt(from) + ' → ' + fmt(to) + ' · ' + nights(from, to) + ' nights';

  const save = () => {
    if (!dest) return flash('Choose where you’re going from the list.');
    if (!from) return flash('Pick your dates on the calendar.');
    set((s) => ({ myTrips: [{ city: dest.city, country: dest.country, from: fmt(from), to: to ? fmt(to) : '', wants, vis, note }, ...s.myTrips] }));
    flash('Trip posted. We’ll let members in ' + dest.city + ' know.');
    router.back();
  };

  return (
    <Screen bar={<TopBar title="ADD A TRIP" />} footer={<Button label="Post trip" onPress={save} />}>
      <T v="label" style={{ marginBottom: 10 }}>Where are you going?</T>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: color.paper, borderRadius: 14, borderWidth: 1, borderColor: color.border, paddingHorizontal: 14 }}>
        <Icon name="search" size={18} stroke={color.muted} />
        <TextInput
          value={city}
          onChangeText={(v) => { setCity(v); setPicked(false); }}
          placeholder="City or region"
          placeholderTextColor={color.faint}
          style={{ flex: 1, height: 50, fontFamily: font.sans, fontSize: 16, color: color.ink }}
        />
        {picked && <Icon name="check" size={18} stroke={color.gold} />}
      </View>
      {hits.length > 0 && (
        <Card style={{ padding: 0, marginTop: 8 }}>
          {hits.map((d, i) => (
            <Pressable key={d.city} onPress={() => { setCity(d.city); setPicked(true); }} style={[{ flexDirection: 'row', padding: 14, alignItems: 'center' }, i > 0 && { borderTopWidth: 1, borderTopColor: color.fog }]}>
              <View style={{ flex: 1 }}>
                <T v="bodyMedium">{d.city}</T>
                <T v="small">{d.country}</T>
              </View>
              <T v="mono">{d.members} members</T>
            </Pressable>
          ))}
        </Card>
      )}
      {dest && <T v="small" style={{ color: color.gold, marginTop: 8 }}>{dest.members} members in {dest.city}, {dest.hosts.length} happy to host</T>}

      <Section label="When · tap arrival, then departure">
        <T v="serif" style={{ marginBottom: 10 }}>{summary}</T>
        <Calendar mode="future" start={from} end={to} onPick={pickDay} />
      </Section>

      <Section label="What are you looking for?">
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
          {WANTS.map((w) => {
            const on = wants.includes(w);
            return <Chip key={w} label={w} on={on} onPress={() => setWants(on ? wants.filter((x) => x !== w) : [...wants, w])} />;
          })}
        </View>
      </Section>

      <Section label="Who can see this trip">
        <View style={{ flexDirection: 'row', gap: 8 }}>
          <Chip label="All members" on={vis === 'all'} onPress={() => setVis('all')} />
          <Chip label="My connections" on={vis === 'conn'} onPress={() => setVis('conn')} />
        </View>
      </Section>

      <View style={{ marginTop: 26 }}>
        <Field label="A note for members (optional)" value={note} onChangeText={setNote} multiline placeholder="Anything members should know" />
      </View>
    </Screen>
  );
}
