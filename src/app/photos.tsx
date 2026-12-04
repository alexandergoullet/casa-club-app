// Edit photos: up to 6, tap to make main, × to remove. Every photo is checked by the club before members see it.

import { Pressable, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Screen, TopBar } from '@/chrome';
import { Button, Card, Icon, T } from '@/ui';
import { color, font } from '@/theme';
import { useStore } from '@/store';

const PALETTE = ['#4B5D3A', '#6B3F3F', '#3E3550', '#22303F', '#7A5A3A', '#2E3F4F'];

export default function Photos() {
  const router = useRouter();
  const { photos, set, flash } = useStore();

  return (
    <Screen
      bar={<TopBar title="YOUR PHOTOS" />}
      footer={<Button label="Done" onPress={() => { flash('Photos saved. New ones show once the club has checked them.'); router.back(); }} />}>
      <T v="title">Your photos</T>
      <T v="small" style={{ marginTop: 6, marginBottom: 20 }}>Up to 6. Tap a photo to make it your main one. Members see your main photo first.</T>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>
        {Array.from({ length: 6 }).map((_, i) => {
          const tone = photos[i];
          if (tone) {
            return (
              <Pressable
                key={i}
                accessibilityLabel={i === 0 ? 'Main photo' : 'Make photo ' + (i + 1) + ' your main photo'}
                onPress={() => i > 0 && set({ photos: [tone, ...photos.filter((_, j) => j !== i)] })}
                style={{ width: '31%', aspectRatio: 0.78, borderRadius: 14, backgroundColor: tone, borderWidth: i === 0 ? 2 : 0, borderColor: color.straw, alignItems: 'center', justifyContent: 'center' }}>
                <Text style={{ fontFamily: font.serifLight, fontSize: 26, color: color.fog }}>A</Text>
                {i === 0 && (
                  <View style={{ position: 'absolute', left: 8, bottom: 8, backgroundColor: color.goldLight, borderRadius: 6, paddingHorizontal: 6, paddingVertical: 2 }}>
                    <Text style={{ fontFamily: font.monoMedium, fontSize: 9, color: color.ink, letterSpacing: 1 }}>MAIN</Text>
                  </View>
                )}
                <Pressable
                  accessibilityLabel={'Remove photo ' + (i + 1)}
                  hitSlop={6}
                  onPress={() => (photos.length <= 1 ? flash('Keep at least one photo.') : set({ photos: photos.filter((_, j) => j !== i) }))}
                  style={{ position: 'absolute', top: 6, right: 6, width: 24, height: 24, borderRadius: 12, backgroundColor: 'rgba(22,32,27,.7)', alignItems: 'center', justifyContent: 'center' }}>
                  <Icon name="close" size={12} stroke={color.fog} width={2} />
                </Pressable>
              </Pressable>
            );
          }
          const isNext = i === photos.length;
          return (
            <Pressable
              key={i}
              disabled={!isNext}
              accessibilityLabel="Add a photo"
              onPress={() => { set({ photos: [...photos, PALETTE[photos.length % PALETTE.length]] }); flash('The camera roll picker arrives with the backend.'); }}
              style={{ width: '31%', aspectRatio: 0.78, borderRadius: 14, borderWidth: 1, borderStyle: 'dashed', borderColor: color.rule, alignItems: 'center', justifyContent: 'center', opacity: isNext ? 1 : 0.5 }}>
              {isNext && <><Icon name="plus" size={20} stroke={color.muted} /><T v="small">Add</T></>}
            </Pressable>
          );
        })}
      </View>
      <Card style={{ marginTop: 22 }}>
        <T v="label" style={{ marginBottom: 6 }}>What works well</T>
        <T v="small">A clear photo of your face as your main one, and at least one on a course. Every photo is checked by the club before members see it.</T>
      </Card>
    </Screen>
  );
}
