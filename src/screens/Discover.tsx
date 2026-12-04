// Discover: one member at a time. Swipe right = Play with me, left = next.
// When both members want to play, it's a match and a chat opens.

import { useMemo, useState } from 'react';
import { Animated, Modal, PanResponder, Pressable, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { Avatar, Button, Icon, Switch, T } from '@/ui';
import { MatchModal, usePlay } from './Match';
import { color, font, radius, shadow } from '@/theme';
import { HCP_RANGES, MEMBERS, mutualShort, type Member } from '@/data';
import { useStore } from '@/store';

const THRESHOLD = 100;

export function useDeck() {
  const { myTrips, place, hostsOnly, hcpF } = useStore();
  const places = useMemo(
    () => [
      { id: 'near', title: 'Near you', sub: 'Based on where you are now', icon: 'near' as const },
      ...myTrips.map((t, i) => ({ id: 'trip' + i, title: t.city, sub: 'Your trip · ' + (t.to ? t.from + ' to ' + t.to : t.from), icon: 'plane' as const })),
      { id: 'any', title: 'Anywhere', sub: 'Members all over the world', icon: 'globe' as const },
    ],
    [myTrips],
  );
  const placeIdx = Math.max(0, places.findIndex((p) => p.id === place));
  const [, lo, hi] = HCP_RANGES[hcpF];
  const filtered = MEMBERS.filter((m) => (!hostsOnly || m.hosts) && m.hcp >= lo && m.hcp <= hi);
  // Sample data: rotate the deck per place so each place shows a different first member.
  const rot = filtered.length ? placeIdx % filtered.length : 0;
  const deck = filtered.slice(rot).concat(filtered.slice(0, rot));
  return { places, placeIdx, place: places[placeIdx], filtered, deck };
}

function PhotoCard({ m, onOpen }: { m: Member; onOpen?: () => void }) {
  return (
    <Pressable onPress={onOpen} style={styles.card} accessibilityRole="button" accessibilityLabel={'Open ' + m.name + '’s profile'}>
      <Image source={m.photo} style={StyleSheet.absoluteFill} contentFit="cover" transition={200} />
      <LinearGradient colors={['rgba(22,32,27,.35)', 'transparent']} style={[StyleSheet.absoluteFill, { bottom: '70%' }]} />
      <View style={styles.bars}>
        {[0, 1, 2].map((i) => (
          <View key={i} style={[styles.bar, { backgroundColor: i === 0 ? color.fog : 'rgba(236,238,233,.4)' }]} />
        ))}
      </View>
      {m.hosts && (
        <View style={styles.hostPill}>
          <Text style={{ fontFamily: font.sansMedium, fontSize: 12, color: color.ink }}>Hosts guests</Text>
        </View>
      )}
      <View style={{ position: 'absolute', alignSelf: 'center', top: '24%' }}>
        <Avatar initials={m.initials} tone={m.tone} size={84} ring="rgba(236,238,233,.6)" />
      </View>
      <View style={styles.panel}>
        <View style={{ flexDirection: 'row', alignItems: 'baseline', justifyContent: 'space-between' }}>
          <Text style={styles.name}>{m.name}</Text>
          <Text style={styles.hcp}>HCP {m.hcp}</Text>
        </View>
        <Text style={styles.work}>{m.work} · {m.city}</Text>
        <Text style={styles.about} numberOfLines={3}>{m.about}</Text>
        <View style={styles.panelFoot}>
          <Text style={styles.foot} numberOfLines={1}>{m.club}</Text>
          <Text style={[styles.foot, { color: color.goldLight }]}>{mutualShort(m)}</Text>
        </View>
      </View>
    </Pressable>
  );
}

export default function Discover() {
  const router = useRouter();
  const { width } = useWindowDimensions();
  const s = useStore();
  const { places, placeIdx, place, filtered, deck } = useDeck();
  const [placeOpen, setPlaceOpen] = useState(false);
  const [filterOpen, setFilterOpen] = useState(false);

  const card = deck[s.idx];
  const next = deck[s.idx + 1];

  const dx = useState(() => new Animated.Value(0))[0];

  const advance = () => s.set((st) => ({ idx: st.idx + 1 }));
  const { play: connect, match, close } = usePlay(advance);
  // Rebuilt each render so the handlers always see the current card.
  const pan = PanResponder.create({
        onMoveShouldSetPanResponder: (_, g) => Math.abs(g.dx) > 6 && Math.abs(g.dx) > Math.abs(g.dy),
        onPanResponderMove: (_, g) => dx.setValue(g.dx),
        onPanResponderRelease: (_, g) => {
          const c = card;
          const go = g.dx > THRESHOLD || g.vx > 0.8 ? 1 : g.dx < -THRESHOLD || g.vx < -0.8 ? -1 : 0;
          if (!go || !c) {
            Animated.spring(dx, { toValue: 0, useNativeDriver: true, friction: 7 }).start();
            return;
          }
          Animated.timing(dx, { toValue: go * (width + 120), duration: 300, useNativeDriver: true }).start(() => {
            if (go > 0) connect(c);
            else advance();
            // Reset after the next card has rendered, so the old one doesn't flash back.
            requestAnimationFrame(() => dx.setValue(0));
          });
        },
        onPanResponderTerminate: () => {
          Animated.spring(dx, { toValue: 0, useNativeDriver: true }).start();
        },
      });

  const rotate = dx.interpolate({ inputRange: [-240, 0, 240], outputRange: ['-6deg', '0deg', '6deg'], extrapolate: 'clamp' });
  const play = dx.interpolate({ inputRange: [0, THRESHOLD], outputRange: [0, 1], extrapolate: 'clamp' });
  const skip = dx.interpolate({ inputRange: [-THRESHOLD, 0], outputRange: [1, 0], extrapolate: 'clamp' });
  const glow = dx.interpolate({ inputRange: [0, 260], outputRange: [0, 0.9], extrapolate: 'clamp' });
  const backProgress = dx.interpolate({ inputRange: [-140, 0, 140], outputRange: [1, 0, 1], extrapolate: 'clamp' });

  const placeLine = place.id === 'near' ? ['near', 'you'] : place.id === 'any' ? ['around', 'the world'] : ['in', place.title];

  return (
    <View style={{ flex: 1, paddingHorizontal: 16 }}>
      <View style={styles.placeRow}>
        <Pressable accessibilityRole="button" accessibilityState={{ expanded: placeOpen }} onPress={() => setPlaceOpen(!placeOpen)} style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
          <Text style={styles.placeText}>
            Members {placeLine[0]} <Text style={{ fontFamily: font.serifItalic, color: color.gold }}>{placeLine[1]}</Text>
          </Text>
          <View style={{ transform: [{ rotate: placeOpen ? '180deg' : '0deg' }] }}>
            <Icon name="down" size={18} />
          </View>
        </Pressable>
        <Pressable accessibilityRole="button" accessibilityLabel="Filters" onPress={() => { setFilterOpen(true); setPlaceOpen(false); }} style={styles.filterBtn}>
          <Icon name="filter" size={18} />
          {(s.hostsOnly || s.hcpF > 0) && <View style={styles.filterDot} />}
        </Pressable>
      </View>

      {placeOpen && (
        <View style={[styles.placeMenu, shadow.lifted]}>
          {places.map((p, i) => (
            <Pressable
              key={p.id}
              accessibilityRole="button"
              accessibilityState={{ selected: i === placeIdx }}
              onPress={() => { s.set({ place: p.id, idx: 0 }); setPlaceOpen(false); }}
              style={[styles.placeItem, { backgroundColor: i === placeIdx ? color.paperSoft : color.paper }, i > 0 && { borderTopWidth: 1, borderTopColor: color.fog }]}>
              <Icon name={p.icon} size={20} stroke={color.gold} />
              <View style={{ flex: 1 }}>
                <T v="bodyMedium">{p.title}</T>
                <T v="small">{p.sub}</T>
              </View>
              {i === placeIdx && <Icon name="check" size={18} />}
            </Pressable>
          ))}
        </View>
      )}

      <View style={{ flex: 1, marginTop: 6 }}>
        {card ? (
          <>
            {next && (
              <Animated.View
                style={[StyleSheet.absoluteFill, {
                  opacity: backProgress.interpolate({ inputRange: [0, 1], outputRange: [0.5, 1] }),
                  transform: [
                    { translateY: backProgress.interpolate({ inputRange: [0, 1], outputRange: [10, 0] }) },
                    { scale: backProgress.interpolate({ inputRange: [0, 1], outputRange: [0.92, 1] }) },
                  ],
                }]}>
                <PhotoCard m={next} />
              </Animated.View>
            )}
            <Animated.View key={card.id} {...pan.panHandlers} style={[StyleSheet.absoluteFill, shadow.lifted, { transform: [{ translateX: dx }, { rotate }] }]}>
              <PhotoCard m={card} onOpen={() => router.push({ pathname: '/member/[id]', params: { id: card.id } })} />
              <Animated.View pointerEvents="none" style={[styles.glow, { opacity: glow }]} />
              <Animated.View pointerEvents="none" style={[styles.badge, styles.badgePlay, { opacity: play, transform: [{ scale: play.interpolate({ inputRange: [0, 1], outputRange: [0.6, 1] }) }] }]}>
                <Icon name="rounds" size={26} stroke={color.ink} width={2} />
              </Animated.View>
              <Animated.View pointerEvents="none" style={[styles.badge, styles.badgeNext, { opacity: skip, transform: [{ scale: skip.interpolate({ inputRange: [0, 1], outputRange: [0.6, 1] }) }] }]}>
                <Icon name="arrow" size={24} stroke={color.fog} width={2} />
              </Animated.View>
            </Animated.View>
          </>
        ) : (
          <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24 }}>
            <T v="title" style={{ textAlign: 'center' }}>That’s everyone, for now.</T>
            <T v="small" style={{ textAlign: 'center', marginTop: 10, marginBottom: 22 }}>
              New members are approved every week. Add a trip to meet members where you’re playing next.
            </T>
            <Button label="Start again" kind="secondary" onPress={() => s.set({ idx: 0 })} />
          </View>
        )}
      </View>

      {card && (
        <Text style={styles.hint}>← NEXT   ·   TAP FOR PROFILE   ·   PLAY →</Text>
      )}

      <Modal visible={filterOpen} transparent animationType="slide" onRequestClose={() => setFilterOpen(false)}>
        <Pressable style={styles.scrim} onPress={() => setFilterOpen(false)} accessibilityLabel="Close filters" />
        <View style={styles.sheet}>
          <View style={styles.grabber} />
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
            <T v="title" style={{ fontSize: 26 }}>Filters</T>
            <Pressable onPress={() => s.set({ hostsOnly: false, hcpF: 0, idx: 0 })}>
              <T v="bodyMedium" style={{ color: color.gold }}>Reset</T>
            </Pressable>
          </View>
          <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 22, gap: 12 }}>
            <View style={{ flex: 1 }}>
              <T v="bodyMedium">Only members who host</T>
              <T v="small">People who can bring you to their club</T>
            </View>
            <Switch label="Only members who host" on={s.hostsOnly} onPress={() => s.set({ hostsOnly: !s.hostsOnly, idx: 0 })} />
          </View>
          <T v="label" style={{ marginTop: 26, marginBottom: 10 }}>Handicap</T>
          <View style={{ flexDirection: 'row', gap: 8 }}>
            {HCP_RANGES.map(([label], i) => {
              const on = s.hcpF === i;
              return (
                <Pressable
                  key={label}
                  accessibilityRole="button"
                  accessibilityState={{ selected: on }}
                  onPress={() => s.set({ hcpF: i, idx: 0 })}
                  style={[styles.seg, { backgroundColor: on ? color.ink : color.paper, borderColor: on ? color.ink : color.border }]}>
                  <Text style={{ fontFamily: font.sansMedium, fontSize: 14, color: on ? color.fog : color.ink }}>{label}</Text>
                </Pressable>
              );
            })}
          </View>
          <Button
            style={{ marginTop: 28 }}
            label={filtered.length ? 'Show ' + filtered.length + (filtered.length === 1 ? ' member' : ' members') : 'No members match'}
            onPress={() => setFilterOpen(false)}
          />
        </View>
      </Modal>

      <MatchModal match={match} onClose={close} onDone={advance} />
    </View>
  );
}

const styles = StyleSheet.create({
  placeRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 6, paddingVertical: 6 },
  placeText: { fontFamily: font.serifLight, fontSize: 22, color: color.ink },
  filterBtn: { width: 40, height: 40, borderRadius: 20, backgroundColor: color.paper, borderWidth: 1, borderColor: color.border, alignItems: 'center', justifyContent: 'center' },
  filterDot: { position: 'absolute', top: 8, right: 9, width: 7, height: 7, borderRadius: 4, backgroundColor: color.straw },
  placeMenu: { position: 'absolute', top: 54, left: 16, right: 16, zIndex: 10, backgroundColor: color.paper, borderRadius: radius.card, overflow: 'hidden', borderWidth: 1, borderColor: color.border },
  placeItem: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 14 },
  card: { flex: 1, borderRadius: radius.discover, overflow: 'hidden', backgroundColor: color.inkSoft },
  bars: { position: 'absolute', top: 12, left: 14, right: 14, flexDirection: 'row', gap: 5 },
  bar: { flex: 1, height: 3, borderRadius: 2 },
  hostPill: { position: 'absolute', top: 26, left: 14, backgroundColor: color.goldLight, borderRadius: 999, paddingHorizontal: 11, paddingVertical: 5 },
  panel: { position: 'absolute', left: 10, right: 10, bottom: 10, backgroundColor: 'rgba(22,32,27,.92)', borderRadius: 18, padding: 16 },
  name: { fontFamily: font.serifLight, fontSize: 28, color: color.fog, flexShrink: 1 },
  hcp: { fontFamily: font.monoMedium, fontSize: 11, letterSpacing: 1.2, color: color.goldLight },
  work: { fontFamily: font.sans, fontSize: 14, color: 'rgba(236,238,233,.75)', marginTop: 2 },
  about: { fontFamily: font.sans, fontSize: 14, lineHeight: 20, color: color.fog, marginTop: 10 },
  panelFoot: { flexDirection: 'row', justifyContent: 'space-between', gap: 10, marginTop: 12, paddingTop: 10, borderTopWidth: 1, borderTopColor: 'rgba(236,238,233,.15)' },
  foot: { fontFamily: font.mono, fontSize: 10.5, letterSpacing: 0.8, color: 'rgba(236,238,233,.6)', flexShrink: 1 },
  glow: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, borderRadius: radius.discover, borderWidth: 3, borderColor: color.goldLight },
  badge: { position: 'absolute', top: 70, width: 58, height: 58, borderRadius: 29, alignItems: 'center', justifyContent: 'center' },
  badgePlay: { left: 22, backgroundColor: color.goldLight },
  badgeNext: { right: 22, backgroundColor: 'rgba(22,32,27,.85)' },
  hint: { textAlign: 'center', fontFamily: font.mono, fontSize: 10, letterSpacing: 1.4, color: color.muted, paddingVertical: 12 },
  scrim: { flex: 1, backgroundColor: 'rgba(22,32,27,.4)' },
  sheet: { backgroundColor: color.fog, borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 22, paddingBottom: 40 },
  grabber: { alignSelf: 'center', width: 40, height: 4, borderRadius: 2, backgroundColor: color.rule, marginBottom: 16 },
  seg: { flex: 1, height: 42, borderRadius: 12, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
});
