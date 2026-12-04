// Screen frame: safe-area padding, top bar and a scrolling body.

import type { ReactNode } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Icon } from './ui';
import { color, font } from './theme';

export function TopBar({ title, onBack, right, left }: { title: string; onBack?: () => void; right?: ReactNode; left?: ReactNode }) {
  const router = useRouter();
  return (
    <View style={styles.bar}>
      <View style={styles.side}>
        {left ?? (
          <Pressable accessibilityRole="button" accessibilityLabel="Back" hitSlop={10} onPress={onBack ?? (() => router.back())}>
            <Icon name="back" />
          </Pressable>
        )}
      </View>
      <Text style={styles.title}>{title}</Text>
      <View style={[styles.side, { alignItems: 'flex-end' }]}>{right}</View>
    </View>
  );
}

export function Screen({ children, bar, footer, scroll = true, style }: {
  children: ReactNode; bar?: ReactNode; footer?: ReactNode; scroll?: boolean; style?: StyleProp<ViewStyle>;
}) {
  const insets = useSafeAreaInsets();
  return (
    <KeyboardAvoidingView style={{ flex: 1, backgroundColor: color.fog, paddingTop: insets.top }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      {bar}
      {scroll ? (
        <ScrollView contentContainerStyle={[{ padding: 22, paddingBottom: 40 }, style]} keyboardShouldPersistTaps="handled">
          {children}
        </ScrollView>
      ) : (
        <View style={[{ flex: 1 }, style]}>{children}</View>
      )}
      {footer && <View style={[styles.footer, { paddingBottom: insets.bottom + 14 }]}>{footer}</View>}
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  bar: { height: 52, flexDirection: 'row', alignItems: 'center', paddingHorizontal: 18 },
  side: { width: 70 },
  title: { flex: 1, textAlign: 'center', fontFamily: font.monoMedium, fontSize: 11, letterSpacing: 2, color: color.ink },
  footer: { paddingHorizontal: 22, paddingTop: 12, borderTopWidth: 1, borderTopColor: color.border, backgroundColor: color.fog },
});
