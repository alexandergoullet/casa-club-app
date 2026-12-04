// "Play with me" and the match screen, shared by Discover and the full profile.

import { useState } from 'react';
import { Modal, StyleSheet, View } from 'react-native';
import * as Haptics from 'expo-haptics';
import { useRouter } from 'expo-router';
import { Avatar, Button, T } from '@/ui';
import { color } from '@/theme';
import type { Member } from '@/data';
import { useStore } from '@/store';

export function usePlay(onDone: () => void) {
  const s = useStore();
  const [match, setMatch] = useState<Member | null>(null);
  const play = (m: Member) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => {});
    if (m.yes) {
      s.set((st) => ({ chats: st.chats.includes(m.id) ? st.chats : [m.id, ...st.chats] }));
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
      setMatch(m);
    } else {
      s.flash('Sent. If ' + m.first + ' wants to play too, you’ll be matched.');
      onDone();
    }
  };
  return { play, match, close: () => setMatch(null) };
}

export function MatchModal({ match, onClose, onDone }: { match: Member | null; onClose: () => void; onDone: () => void }) {
  const router = useRouter();
  return (
    <Modal visible={!!match} transparent animationType="fade" onRequestClose={() => { onClose(); onDone(); }}>
      {match && (
        <View style={styles.match}>
          <View style={{ flexDirection: 'row', marginBottom: 28 }}>
            <View style={{ marginRight: -14 }}>
              <Avatar initials="A" tone="#1F3A2E" size={92} ring={color.goldLight} />
            </View>
            <Avatar initials={match.initials} tone={match.tone} size={92} ring={color.goldLight} />
          </View>
          <T v="label" style={{ color: color.goldLight }}>It’s a match</T>
          <T v="display" style={{ color: color.fog, textAlign: 'center', marginTop: 12 }}>You and {match.first} both want to play.</T>
          <T style={{ color: 'rgba(236,238,233,.7)', marginTop: 12, textAlign: 'center' }}>Pick a day and a course. The rest is golf.</T>
          <View style={{ alignSelf: 'stretch', gap: 12, marginTop: 36 }}>
            <Button
              kind="gold"
              label="Send a message"
              onPress={() => {
                const id = match.id;
                onClose();
                onDone();
                router.push({ pathname: '/chat/[id]', params: { id } });
              }}
            />
            <Button kind="ghost" label="Keep browsing" onPress={() => { onClose(); onDone(); }} />
          </View>
        </View>
      )}
    </Modal>
  );
}

const styles = StyleSheet.create({
  match: { flex: 1, backgroundColor: 'rgba(22,32,27,.97)', alignItems: 'center', justifyContent: 'center', padding: 28 },
});
