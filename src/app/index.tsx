// Welcome: deep green, two "CASA CLUB" bands scrolling in opposite directions.

import { useEffect, useState } from 'react';
import { Animated, Easing, Pressable, StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { StatusBar } from 'expo-status-bar';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Button } from '@/ui';
import { color, font } from '@/theme';
import { useStore } from '@/store';

function Band({ direction, italic }: { direction: 1 | -1; italic?: boolean }) {
  const [w, setW] = useState(0);
  const x = useState(() => new Animated.Value(0))[0];

  useEffect(() => {
    if (!w) return;
    x.setValue(0);
    const loop = Animated.loop(Animated.timing(x, { toValue: 1, duration: w * 28, easing: Easing.linear, useNativeDriver: true }));
    loop.start();
    return () => loop.stop();
  }, [w, x]);

  // Two identical runs side by side; moving one run's width loops seamlessly.
  const translateX = x.interpolate({ inputRange: [0, 1], outputRange: direction === 1 ? [-w, 0] : [0, -w] });
  const run = (
    <View style={styles.run} onLayout={(e) => setW(e.nativeEvent.layout.width)}>
      {Array.from({ length: 6 }).map((_, i) => (
        <View key={i} style={styles.item}>
          <Text style={[styles.word, italic ? styles.wordGold : styles.wordFog]}>CASA CLUB</Text>
          <Text style={[styles.diamond, { color: italic ? color.fog : color.goldLight }]}>◆</Text>
        </View>
      ))}
    </View>
  );
  return (
    <View style={{ overflow: 'hidden', width: '100%' }} accessible={false} importantForAccessibility="no-hide-descendants">
      <Animated.View style={{ flexDirection: 'row', transform: [{ translateX }] }}>
        {run}
        <View style={styles.run}>
          {Array.from({ length: 6 }).map((_, i) => (
            <View key={i} style={styles.item}>
              <Text style={[styles.word, italic ? styles.wordGold : styles.wordFog]}>CASA CLUB</Text>
              <Text style={[styles.diamond, { color: italic ? color.fog : color.goldLight }]}>◆</Text>
            </View>
          ))}
        </View>
      </Animated.View>
    </View>
  );
}

export default function Welcome() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { set, flash } = useStore();

  return (
    <View style={styles.root}>
      <StatusBar style="light" />
      <LinearGradient
        colors={['#1E2D25', color.ink, '#0F1713']}
        locations={[0, 0.55, 1]}
        style={StyleSheet.absoluteFill}
      />
      {/* Soft glow: stacked faint circles read as a radial gradient on every platform. */}
      {[480, 430, 380, 330, 280, 230, 180, 130].map((d) => (
        <View key={d} style={[styles.glow, { width: d, height: d, borderRadius: d / 2, marginTop: -d / 2 }]} />
      ))}
      <Text style={[styles.top, { marginTop: insets.top + 28 }]}>PRIVATE · WORLDWIDE · BY INVITATION</Text>

      <View style={styles.center} accessibilityRole="header" accessibilityLabel="Casa Club">
        <Band direction={1} />
        <View style={{ height: 14 }} />
        <Band direction={-1} italic />
      </View>

      <View style={{ paddingHorizontal: 24, paddingBottom: insets.bottom + 24, gap: 12 }}>
        <Button
          label="Apply for membership"
          kind="gold"
          onPress={() => {
            set({ invited: false });
            router.push('/apply');
          }}
        />
        <Button
          label="I have an invitation"
          kind="ghost"
          onPress={() => {
            set({ invited: true });
            router.push('/apply');
            flash('Invitation accepted. Your application skips the waitlist.');
          }}
        />
        <Pressable accessibilityRole="button" onPress={() => router.replace('/home')} style={{ paddingVertical: 12, alignItems: 'center' }}>
          <Text style={{ fontFamily: font.sans, fontSize: 14, color: 'rgba(236,238,233,.7)' }}>
            Already a member? <Text style={{ color: color.goldLight, fontFamily: font.sansMedium }}>Sign in</Text>
          </Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: color.ink },
  glow: { position: 'absolute', alignSelf: 'center', top: '48%', backgroundColor: 'rgba(217,198,142,.016)' },
  top: { fontFamily: font.mono, fontSize: 10.5, letterSpacing: 2.4, color: 'rgba(236,238,233,.6)', textAlign: 'center' },
  center: { flex: 1, justifyContent: 'center' },
  run: { flexDirection: 'row' },
  item: { flexDirection: 'row', alignItems: 'center' },
  word: { fontSize: 46, letterSpacing: 6, paddingHorizontal: 18 },
  wordFog: { fontFamily: font.serifLight, color: color.fog },
  wordGold: { fontFamily: font.serifItalic, color: color.goldLight },
  diamond: { fontSize: 10 },
});
