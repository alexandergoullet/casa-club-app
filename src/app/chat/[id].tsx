// One conversation. Bubbles with tails, pill input.

import { useRef, useState } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, TextInput, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Avatar, Icon, T } from '@/ui';
import { color, font } from '@/theme';
import { person } from '@/data';
import { useStore } from '@/store';

export default function Chat() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { log, set } = useStore();
  const [draft, setDraft] = useState('');
  const scroll = useRef<React.ComponentRef<typeof ScrollView>>(null);
  const p = person(id);
  const msgs = log[id] ?? [];

  const send = () => {
    const t = draft.trim();
    if (!t) return;
    setDraft('');
    set((s) => ({ log: { ...s.log, [id]: [...(s.log[id] ?? []), { me: true, text: t }] } }));
  };

  return (
    <KeyboardAvoidingView style={{ flex: 1, backgroundColor: color.fog, paddingTop: insets.top }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 18, paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: color.border }}>
        <Pressable accessibilityRole="button" accessibilityLabel="Back" hitSlop={10} onPress={() => router.back()}>
          <Icon name="back" />
        </Pressable>
        <Avatar initials={p.initials} tone={p.tone} size={40} />
        <View style={{ flex: 1 }}>
          <T v="bodyMedium">{p.name}</T>
          <T v="small" lines={1}>{p.club}</T>
        </View>
      </View>
      <ScrollView ref={scroll} onContentSizeChange={() => scroll.current?.scrollToEnd({ animated: true })} contentContainerStyle={{ padding: 18, gap: 8 }}>
        <T v="mono" style={{ textAlign: 'center', marginBottom: 8 }}>YOU CONNECTED · {p.connected ?? 'TODAY'}</T>
        {msgs.map((m, i) => (
          <View
            key={i}
            style={{
              alignSelf: m.me ? 'flex-end' : 'flex-start', maxWidth: '80%', paddingHorizontal: 14, paddingVertical: 10,
              backgroundColor: m.me ? color.ink : color.paper, borderWidth: 1, borderColor: m.me ? color.ink : color.rule,
              borderRadius: 18, borderBottomRightRadius: m.me ? 4 : 18, borderBottomLeftRadius: m.me ? 18 : 4,
            }}>
            <T style={{ color: m.me ? color.fog : color.ink }}>{m.text}</T>
          </View>
        ))}
      </ScrollView>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, padding: 12, paddingBottom: insets.bottom + 10 }}>
        <TextInput
          value={draft}
          onChangeText={setDraft}
          onSubmitEditing={send}
          returnKeyType="send"
          placeholder={'Message ' + p.first}
          placeholderTextColor={color.faint}
          style={{ flex: 1, height: 46, borderRadius: 23, backgroundColor: color.paper, borderWidth: 1, borderColor: color.border, paddingHorizontal: 18, fontFamily: font.sans, fontSize: 15, color: color.ink }}
        />
        <Pressable accessibilityRole="button" accessibilityLabel="Send" onPress={send} style={{ width: 46, height: 46, borderRadius: 23, backgroundColor: color.ink, alignItems: 'center', justifyContent: 'center', opacity: draft.trim() ? 1 : 0.4 }}>
          <Icon name="send" size={18} stroke={color.fog} />
        </Pressable>
      </View>
    </KeyboardAvoidingView>
  );
}
