// Signed-in home: five tabs with a custom tab bar (gold dot under the active tab).

import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Icon, ICONS } from '@/ui';
import { color, font } from '@/theme';
import { useStore, type Tab } from '@/store';
import Discover from '@/screens/Discover';
import Trips from '@/screens/Trips';
import Rounds from '@/screens/Rounds';
import Inbox from '@/screens/Inbox';
import Profile from '@/screens/Profile';

const TABS: [Tab, string][] = [
  ['discover', 'Discover'], ['trips', 'Trips'], ['rounds', 'Rounds'], ['inbox', 'Messages'], ['me', 'Profile'],
];
const TITLES: Record<Tab, string> = { discover: 'DISCOVER', trips: 'TRIPS', rounds: 'ROUNDS', inbox: 'MESSAGES', me: 'YOUR PROFILE' };

export default function Home() {
  const insets = useSafeAreaInsets();
  const { tab, set } = useStore();
  const Body = { discover: Discover, trips: Trips, rounds: Rounds, inbox: Inbox, me: Profile }[tab];

  return (
    <View style={{ flex: 1, backgroundColor: color.fog, paddingTop: insets.top }}>
      <View style={styles.head}>
        <Text style={styles.brand}>CASA CLUB</Text>
        <Text style={styles.section}>{TITLES[tab]}</Text>
      </View>
      <View style={{ flex: 1 }}>
        <Body />
      </View>
      <View style={[styles.bar, { paddingBottom: Math.max(insets.bottom, 10) }]} accessibilityRole="tablist">
        {TABS.map(([id, label]) => {
          const on = tab === id;
          return (
            <Pressable
              key={id}
              accessibilityRole="tab"
              accessibilityState={{ selected: on }}
              accessibilityLabel={label}
              onPress={() => set({ tab: id })}
              style={styles.tab}>
              <Icon name={id as keyof typeof ICONS} stroke={on ? color.ink : color.muted} width={on ? 1.9 : 1.6} />
              <Text style={[styles.tabLabel, { color: on ? color.ink : color.muted, fontFamily: on ? font.sansSemi : font.sans }]}>{label}</Text>
              <View style={[styles.dot, { backgroundColor: on ? color.straw : 'transparent' }]} />
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  head: { height: 48, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 22 },
  brand: { fontFamily: font.serifLight, fontSize: 17, letterSpacing: 4, color: color.ink },
  section: { fontFamily: font.mono, fontSize: 10.5, letterSpacing: 2, color: color.muted },
  bar: { flexDirection: 'row', borderTopWidth: 1, borderTopColor: color.border, backgroundColor: 'rgba(236,238,233,.97)', paddingTop: 8 },
  tab: { flex: 1, alignItems: 'center', gap: 3 },
  tabLabel: { fontSize: 10.5 },
  dot: { width: 4, height: 4, borderRadius: 2, marginTop: 1 },
});
