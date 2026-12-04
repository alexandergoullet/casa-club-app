// Shared Casa Club components.

import { useEffect, useState, type ReactNode } from 'react';
import {
  Animated, Pressable, StyleSheet, Text, TextInput, View,
  type StyleProp, type TextInputProps, type TextStyle, type ViewStyle,
} from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { color, font, radius, shadow } from './theme';
import { MONTHS_FULL, todayKey } from './dates';

// ---------- Text ----------

type Variant = 'display' | 'title' | 'serif' | 'italic' | 'body' | 'bodyMedium' | 'small' | 'label' | 'mono';

const variants: Record<Variant, TextStyle> = {
  display: { fontFamily: font.serifLight, fontSize: 40, lineHeight: 44, letterSpacing: -0.6, color: color.ink },
  title: { fontFamily: font.serifLight, fontSize: 30, lineHeight: 34, letterSpacing: -0.4, color: color.ink },
  serif: { fontFamily: font.serifLight, fontSize: 20, lineHeight: 26, color: color.ink },
  italic: { fontFamily: font.serifItalic, fontSize: 20, lineHeight: 26, color: color.ink },
  body: { fontFamily: font.sans, fontSize: 15, lineHeight: 22, color: color.ink },
  bodyMedium: { fontFamily: font.sansMedium, fontSize: 15, lineHeight: 22, color: color.ink },
  small: { fontFamily: font.sans, fontSize: 13, lineHeight: 18, color: color.muted },
  label: { fontFamily: font.monoMedium, fontSize: 10.5, letterSpacing: 1.6, color: color.muted, textTransform: 'uppercase' },
  mono: { fontFamily: font.mono, fontSize: 11, letterSpacing: 1, color: color.muted },
};

export function T({ v = 'body', style, children, lines }: { v?: Variant; style?: StyleProp<TextStyle>; children: ReactNode; lines?: number }) {
  return (
    <Text style={[variants[v], style]} numberOfLines={lines}>
      {children}
    </Text>
  );
}

// ---------- Icons (24px line icons, same paths as the prototype) ----------

export const ICONS = {
  discover: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM15.5 8.5l-2 5-5 2 2-5z',
  trips: 'M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21zM12 7.5a2 2 0 1 0 0 4 2 2 0 0 0 0-4z',
  inbox: 'M4 5h16v11H9l-5 4z',
  rounds: 'M11 20V4l7 3-7 3M6 20h12',
  me: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21a8 8 0 0 1 16 0',
  back: 'M15 5l-7 7 7 7',
  chevron: 'M9 5l7 7-7 7',
  down: 'M6 9l6 6 6-6',
  close: 'M6 6l12 12M18 6L6 18',
  filter: 'M4 7h10M18 7h2M4 17h4M12 17h8M14 5v4M8 15v4',
  plus: 'M12 5v14M5 12h14',
  arrow: 'M5 12h14M13 6l6 6-6 6',
  near: 'M12 3v3M12 18v3M3 12h3M18 12h3M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8z',
  plane: 'M3 16l7-3 4-8 2 1-2 7 6 1 1 2-7 1-4 4-2-1 1-4-5 1z',
  globe: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM3 12h18M12 3c3 3.5 3 14.5 0 18M12 3c-3 3.5-3 14.5 0 18',
  camera: 'M4 8h3l2-3h6l2 3h3v11H4zM12 10a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7z',
  search: 'M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14zM20 20l-4-4',
  check: 'M5 12l5 5 9-10',
  send: 'M4 12l16-8-6 16-2-6z',
} as const;

export function Icon({ name, size = 22, stroke = color.ink, width = 1.6 }: { name: keyof typeof ICONS; size?: number; stroke?: string; width?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path d={ICONS[name]} stroke={stroke} strokeWidth={width} strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
  );
}

// ---------- Buttons ----------

type BtnKind = 'primary' | 'secondary' | 'gold' | 'ghost' | 'light';

export function Button({ label, onPress, kind = 'primary', style, small, disabled }: {
  label: string; onPress?: () => void; kind?: BtnKind; style?: StyleProp<ViewStyle>; small?: boolean; disabled?: boolean;
}) {
  const k = {
    primary: { bg: color.ink, fg: color.fog, border: color.ink },
    secondary: { bg: 'transparent', fg: color.ink, border: color.rule },
    gold: { bg: color.goldLight, fg: color.ink, border: color.goldLight },
    ghost: { bg: 'transparent', fg: color.fog, border: 'rgba(236,238,233,.35)' },
    light: { bg: color.fog, fg: color.ink, border: color.fog },
  }[kind];
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      disabled={disabled}
      style={({ pressed }) => [
        styles.btn,
        small && styles.btnSmall,
        { backgroundColor: k.bg, borderColor: k.border, opacity: disabled ? 0.4 : pressed ? 0.85 : 1, transform: [{ scale: pressed ? 0.98 : 1 }] },
        style,
      ]}>
      <Text style={[styles.btnText, small && { fontSize: 13 }, { color: k.fg }]}>{label}</Text>
    </Pressable>
  );
}

export function IconButton({ name, onPress, label, dark, size = 40 }: { name: keyof typeof ICONS; onPress?: () => void; label: string; dark?: boolean; size?: number }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      hitSlop={8}
      style={({ pressed }) => [
        { width: size, height: size, borderRadius: size / 2, alignItems: 'center', justifyContent: 'center', opacity: pressed ? 0.6 : 1 },
        dark ? { backgroundColor: 'rgba(22,32,27,.55)' } : { backgroundColor: color.paper, borderWidth: 1, borderColor: color.border },
      ]}>
      <Icon name={name} size={18} stroke={dark ? color.fog : color.ink} />
    </Pressable>
  );
}

// ---------- Avatar ----------

export function Avatar({ initials, tone, size = 44, ring }: { initials: string; tone: string; size?: number; ring?: string }) {
  return (
    <View
      style={{
        width: size, height: size, borderRadius: size / 2, backgroundColor: tone, alignItems: 'center', justifyContent: 'center',
        borderWidth: ring ? 2 : 0, borderColor: ring,
      }}>
      <Text style={{ fontFamily: font.serifLight, color: color.fog, fontSize: size * 0.38 }}>{initials}</Text>
    </View>
  );
}

export function AvatarStack({ people, size = 26 }: { people: { initials: string; tone: string }[]; size?: number }) {
  return (
    <View style={{ flexDirection: 'row' }}>
      {people.map((p, i) => (
        <View key={i} style={{ marginLeft: i ? -8 : 0, borderRadius: size, borderWidth: 2, borderColor: color.paper }}>
          <Avatar initials={p.initials} tone={p.tone} size={size} />
        </View>
      ))}
    </View>
  );
}

// ---------- Chip, Switch, Card ----------

export function Chip({ label, on, onPress, children }: { label: string; on: boolean; onPress: () => void; children?: ReactNode }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected: on }}
      onPress={onPress}
      style={[styles.chip, { backgroundColor: on ? color.ink : 'transparent', borderColor: on ? color.ink : color.rule }]}>
      {children}
      <Text style={{ fontFamily: font.sansMedium, fontSize: 13, color: on ? color.fog : color.ink }}>{label}</Text>
    </Pressable>
  );
}

export function Switch({ on, onPress, label }: { on: boolean; onPress: () => void; label: string }) {
  const x = useState(() => new Animated.Value(on ? 1 : 0))[0];
  useEffect(() => {
    Animated.timing(x, { toValue: on ? 1 : 0, duration: 180, useNativeDriver: false }).start();
  }, [on, x]);
  return (
    <Pressable accessibilityRole="switch" accessibilityLabel={label} accessibilityState={{ checked: on }} onPress={onPress} hitSlop={8}>
      <Animated.View
        style={{
          width: 46, height: 26, borderRadius: 13, justifyContent: 'center',
          backgroundColor: x.interpolate({ inputRange: [0, 1], outputRange: [color.rule, color.ink] }),
        }}>
        <Animated.View
          style={{
            width: 20, height: 20, borderRadius: 10, backgroundColor: color.paper,
            transform: [{ translateX: x.interpolate({ inputRange: [0, 1], outputRange: [3, 23] }) }],
          }}
        />
      </Animated.View>
    </Pressable>
  );
}

export function Card({ children, style, dark }: { children: ReactNode; style?: StyleProp<ViewStyle>; dark?: boolean }) {
  return <View style={[styles.card, dark && { backgroundColor: color.ink, borderColor: color.ink }, style]}>{children}</View>;
}

// ---------- Inputs ----------

export function Field({ label, style, ...rest }: TextInputProps & { label: string }) {
  return (
    <View style={{ marginBottom: 20 }}>
      <T v="label">{label}</T>
      <TextInput
        placeholderTextColor={color.faint}
        style={[styles.field, rest.multiline && { minHeight: 72, textAlignVertical: 'top' }, style]}
        {...rest}
      />
    </View>
  );
}

export function Stepper({ value, onChange, min, max, label }: { value: number; onChange: (n: number) => void; min: number; max: number; label: string }) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 14 }}>
      <Pressable accessibilityLabel={'Lower ' + label} onPress={() => onChange(Math.max(min, value - 1))} style={styles.stepBtn}>
        <Text style={styles.stepText}>−</Text>
      </Pressable>
      <Text style={{ fontFamily: font.serifLight, fontSize: 24, minWidth: 30, textAlign: 'center', color: color.ink }}>{value}</Text>
      <Pressable accessibilityLabel={'Raise ' + label} onPress={() => onChange(Math.min(max, value + 1))} style={styles.stepBtn}>
        <Text style={styles.stepText}>+</Text>
      </Pressable>
    </View>
  );
}

// ---------- Calendar (the only way dates are entered in the app) ----------

type CalProps = {
  /** past: single date, today or earlier. future: date range, today or later. */
  mode: 'past' | 'future';
  start: string | null;
  end?: string | null;
  onPick: (key: string) => void;
};

export function Calendar({ mode, start, end, onPick }: CalProps) {
  const today = todayKey();
  const now = new Date();
  const todayIdx = now.getFullYear() * 12 + now.getMonth();
  const [view, setView] = useState(todayIdx);
  const y = Math.floor(view / 12), m = view % 12;
  const minIdx = mode === 'past' ? todayIdx - 24 : todayIdx;
  const maxIdx = mode === 'past' ? todayIdx : todayIdx + 18;
  const lead = (new Date(y, m, 1).getDay() + 6) % 7;
  const days = new Date(y, m + 1, 0).getDate();
  const key = (d: number) => y + '-' + String(m + 1).padStart(2, '0') + '-' + String(d).padStart(2, '0');

  const cells: ReactNode[] = [];
  for (let i = 0; i < lead; i++) cells.push(<View key={'b' + i} style={styles.calCell} />);
  for (let d = 1; d <= days; d++) {
    const k = key(d);
    const off = mode === 'past' ? k > today : k < today;
    const isS = k === start, isE = k === end, ends = isS || isE;
    const inR = !!(start && end && k > start && k < end);
    const banded = !!(start && end && (inR || ends));
    cells.push(
      <View key={k} style={styles.calCell}>
        {banded && (
          <View
            style={[
              StyleSheet.absoluteFill,
              { top: 3, bottom: 3, backgroundColor: color.band },
              isS && { left: '50%' }, isE && { right: '50%' },
            ]}
          />
        )}
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={d + ' ' + MONTHS_FULL[m]}
          accessibilityState={{ disabled: off, selected: ends }}
          disabled={off}
          onPress={() => onPick(k)}
          style={[styles.calDay, ends && { backgroundColor: color.ink }]}>
          <Text
            style={{
              fontFamily: k === today ? font.sansSemi : font.sans, fontSize: 14,
              color: ends ? color.fog : off ? color.faint : color.ink,
              textDecorationLine: k === today && !ends ? 'underline' : 'none',
            }}>
            {d}
          </Text>
        </Pressable>
      </View>,
    );
  }

  return (
    <View style={[styles.card, { padding: 14 }]}>
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 }}>
        <Pressable accessibilityLabel="Previous month" onPress={() => view > minIdx && setView(view - 1)} style={{ opacity: view > minIdx ? 1 : 0.25, padding: 6 }}>
          <Icon name="back" size={18} />
        </Pressable>
        <T v="serif" style={{ fontSize: 18 }}>{MONTHS_FULL[m] + ' ' + y}</T>
        <Pressable accessibilityLabel="Next month" onPress={() => view < maxIdx && setView(view + 1)} style={{ opacity: view < maxIdx ? 1 : 0.25, padding: 6 }}>
          <Icon name="chevron" size={18} />
        </Pressable>
      </View>
      <View style={{ flexDirection: 'row' }}>
        {['M', 'T', 'W', 'T', 'F', 'S', 'S'].map((d, i) => (
          <Text key={i} style={[styles.calCell, styles.calHead]}>{d}</Text>
        ))}
      </View>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>{cells}</View>
    </View>
  );
}

// ---------- Toast ----------

export function Toast({ text }: { text: string }) {
  const a = useState(() => new Animated.Value(0))[0];
  useEffect(() => {
    Animated.timing(a, { toValue: text ? 1 : 0, duration: 220, useNativeDriver: true }).start();
  }, [text, a]);
  if (!text) return null;
  return (
    <Animated.View
      pointerEvents="none"
      style={[styles.toast, shadow.lifted, { opacity: a, transform: [{ translateY: a.interpolate({ inputRange: [0, 1], outputRange: [12, 0] }) }] }]}>
      <Text style={{ fontFamily: font.sans, fontSize: 14, color: color.fog, textAlign: 'center' }}>{text}</Text>
    </Animated.View>
  );
}

// ---------- Section label ----------

export function Section({ label, children, style }: { label: string; children: ReactNode; style?: StyleProp<ViewStyle> }) {
  return (
    <View style={[{ marginTop: 26 }, style]}>
      <T v="label" style={{ marginBottom: 10 }}>{label}</T>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  btn: { height: 52, borderRadius: radius.button, borderWidth: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 20 },
  btnSmall: { height: 38, paddingHorizontal: 14, borderRadius: 12 },
  btnText: { fontFamily: font.sansMedium, fontSize: 15, letterSpacing: 0.2 },
  chip: { flexDirection: 'row', alignItems: 'center', gap: 6, borderWidth: 1, borderRadius: radius.pill, paddingHorizontal: 14, paddingVertical: 8 },
  card: { backgroundColor: color.paper, borderRadius: radius.card, borderWidth: 1, borderColor: color.border, padding: 16, ...shadow.soft },
  field: { fontFamily: font.sans, fontSize: 16, color: color.ink, borderBottomWidth: 1, borderBottomColor: color.rule, paddingVertical: 10 },
  stepBtn: { width: 36, height: 36, borderRadius: 18, borderWidth: 1, borderColor: color.rule, alignItems: 'center', justifyContent: 'center', backgroundColor: color.paper },
  stepText: { fontFamily: font.sans, fontSize: 20, color: color.ink, marginTop: -2 },
  calCell: { width: `${100 / 7}%`, height: 40, alignItems: 'center', justifyContent: 'center' },
  calHead: { fontFamily: font.mono, fontSize: 11, color: color.muted, textAlign: 'center', lineHeight: 40 },
  calDay: { width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
  toast: { position: 'absolute', left: 24, right: 24, bottom: 110, backgroundColor: color.ink, borderRadius: 16, paddingVertical: 14, paddingHorizontal: 18 },
});
