// Log a round: course search fills in par (par can't be edited), past-only calendar,
// score in a gold ring, and members you played with (they confirm).

import { useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Screen, TopBar } from '@/chrome';
import { Avatar, Button, Calendar, Card, Icon, Section, T } from '@/ui';
import { color, font } from '@/theme';
import { COURSES, PICKABLE_PEOPLE, person } from '@/data';
import { fmt, todayKey } from '@/dates';
import { useStore } from '@/store';

export default function LogRound() {
  const router = useRouter();
  const { set, flash } = useStore();
  const [course, setCourse] = useState('');
  const [picked, setPicked] = useState(false);
  const [date, setDate] = useState(todayKey());
  const [score, setScore] = useState(85);
  const [withIds, setWith] = useState<string[]>([]);

  // Sample list for now. Real app: search a licensed golf course database (every course worldwide).
  const q = course.trim().toLowerCase();
  const hits = q && !picked ? COURSES.filter((c) => (c.name + ' ' + c.place).toLowerCase().includes(q)).slice(0, 5) : [];
  const chosen = picked ? COURSES.find((c) => c.name === course) : undefined;

  const save = () => {
    if (!chosen) return flash('Choose a course from the search first.');
    set((s) => ({ rounds: [{ course: chosen.name, date: fmt(date, true), par: chosen.par, score, with: withIds, pending: withIds.length > 0 }, ...s.rounds] }));
    flash(withIds.length ? 'Round saved. We’ve asked ' + withIds.map((id) => person(id).first).join(' and ') + ' to confirm.' : 'Round saved.');
    router.back();
  };

  return (
    <Screen bar={<TopBar title="LOG A ROUND" />} footer={<Button label="Save round" onPress={save} />}>
      <T v="label" style={{ marginBottom: 10 }}>Search courses</T>
      <View style={styles.search}>
        <Icon name="search" size={18} stroke={color.muted} />
        <TextInput
          value={course}
          onChangeText={(v) => { setCourse(v); setPicked(false); }}
          placeholder="Course name or city"
          placeholderTextColor={color.faint}
          style={styles.input}
        />
        {picked && <Icon name="check" size={18} stroke={color.gold} />}
      </View>
      {hits.length > 0 && (
        <Card style={{ padding: 0, marginTop: 8 }}>
          {hits.map((c, i) => (
            <Pressable key={c.name} onPress={() => { setCourse(c.name); setPicked(true); }} style={[styles.hit, i > 0 && { borderTopWidth: 1, borderTopColor: color.fog }]}>
              <View style={{ flex: 1 }}>
                <T v="bodyMedium">{c.name}</T>
                <T v="small">{c.place}</T>
              </View>
              <T v="mono">PAR {c.par}</T>
            </Pressable>
          ))}
        </Card>
      )}
      {q.length > 2 && !picked && hits.length === 0 && <T v="small" style={{ marginTop: 8 }}>Not found. Try another name or the city.</T>}
      {chosen && <T v="small" style={{ color: color.gold, marginTop: 8 }}>{chosen.place} · par filled in</T>}

      <Section label="Date played">
        <T v="serif" style={{ marginBottom: 10 }}>{fmt(date, true)}</T>
        <Calendar mode="past" start={date} onPick={setDate} />
      </Section>

      <Section label="Your score">
        <View style={styles.scoreCard}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignSelf: 'stretch' }}>
            <T v="label" style={{ color: color.goldLight }}>Strokes</T>
            <T v="label" style={{ color: color.goldLight }}>{chosen ? 'PAR ' + chosen.par : 'PAR —'}</T>
          </View>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 22, marginVertical: 16 }}>
            <Pressable accessibilityLabel="One stroke less" onPress={() => setScore(Math.max(50, score - 1))} style={styles.round}>
              <Text style={styles.roundText}>−</Text>
            </Pressable>
            <View style={styles.ring}>
              <Text style={styles.score}>{score}</Text>
            </View>
            <Pressable accessibilityLabel="One stroke more" onPress={() => setScore(Math.min(160, score + 1))} style={styles.round}>
              <Text style={styles.roundText}>+</Text>
            </Pressable>
          </View>
          <T v="small" style={{ color: 'rgba(236,238,233,.65)', textAlign: 'center' }}>{chosen ? chosen.name : 'Par comes from the course you choose'}</T>
        </View>
      </Section>

      <Section label="Played with">
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
          {PICKABLE_PEOPLE.map((id) => {
            const p = person(id);
            const on = withIds.includes(id);
            return (
              <Pressable
                key={id}
                accessibilityRole="button"
                accessibilityState={{ selected: on }}
                onPress={() => setWith(on ? withIds.filter((x) => x !== id) : [...withIds, id])}
                style={[styles.person, { backgroundColor: on ? color.ink : 'transparent', borderColor: on ? color.ink : color.rule }]}>
                <Avatar initials={p.initials} tone={p.tone} size={24} />
                <Text style={{ fontFamily: font.sansMedium, fontSize: 13, color: on ? color.fog : color.ink }}>{p.first}</Text>
              </Pressable>
            );
          })}
        </View>
        <T v="small" style={{ marginTop: 10 }}>They’ll get a note to confirm the round, and it shows on both your profiles.</T>
      </Section>
    </Screen>
  );
}

const styles = StyleSheet.create({
  search: { flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: color.paper, borderRadius: 14, borderWidth: 1, borderColor: color.border, paddingHorizontal: 14 },
  input: { flex: 1, height: 50, fontFamily: font.sans, fontSize: 16, color: color.ink },
  hit: { flexDirection: 'row', padding: 14, alignItems: 'center' },
  scoreCard: { backgroundColor: '#1F3A2E', borderRadius: 18, padding: 18, alignItems: 'center' },
  ring: { width: 124, height: 124, borderRadius: 62, borderWidth: 2, borderColor: color.goldLight, alignItems: 'center', justifyContent: 'center' },
  score: { fontFamily: font.serifLight, fontSize: 56, color: color.fog },
  round: { width: 46, height: 46, borderRadius: 23, borderWidth: 1, borderColor: 'rgba(236,238,233,.35)', alignItems: 'center', justifyContent: 'center' },
  roundText: { fontFamily: font.sans, fontSize: 24, color: color.fog, marginTop: -2 },
  person: { flexDirection: 'row', alignItems: 'center', gap: 7, borderWidth: 1, borderRadius: 999, paddingLeft: 4, paddingRight: 12, paddingVertical: 4 },
});
