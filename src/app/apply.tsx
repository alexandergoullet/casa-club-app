// Three-step application: about you, your game, introductions. LinkedIn is required.

import { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Screen } from '@/chrome';
import { Button, Field, Icon, T } from '@/ui';
import { color, font, radius } from '@/theme';
import { useStore } from '@/store';

export default function Apply() {
  const router = useRouter();
  const { set, flash, me } = useStore();
  const [step, setStep] = useState(1);
  const [f, setF] = useState({
    name: me.name === 'Alexander' ? '' : me.name, city: '', work: '', photos: 0,
    club: '', hcp: '', about: '', round: '', host: true,
    introducedBy: '', instagram: '', linkedin: '',
  });
  const up = (k: keyof typeof f) => (v: string) => setF({ ...f, [k]: v });

  const next = () => {
    if (step === 1 && !f.name.trim()) return flash('Add your full name.');
    if (step === 3 && !/linkedin\.com\/|^[\w-]{3,}$/i.test(f.linkedin.trim())) return flash('Add your LinkedIn profile. It’s required.');
    if (step < 3) return setStep(step + 1);
    set((s) => ({
      me: {
        ...s.me, name: f.name.trim().split(' ')[0] || s.me.name, city: f.city, work: f.work, club: f.club,
        hcp: Number(f.hcp) || s.me.hcp, about: f.about.slice(0, 300), round: f.round, hosting: f.host,
      },
    }));
    router.replace('/review');
  };

  return (
    <Screen
      bar={
        <View style={{ flexDirection: 'row', alignItems: 'center', paddingHorizontal: 18, height: 52, gap: 14 }}>
          <Pressable accessibilityLabel="Back" hitSlop={10} onPress={() => (step > 1 ? setStep(step - 1) : router.back())}>
            <Icon name="back" />
          </Pressable>
          <View style={{ flex: 1, flexDirection: 'row', gap: 6 }}>
            {[1, 2, 3].map((n) => (
              <View key={n} style={{ flex: 1, height: 3, borderRadius: 2, backgroundColor: n <= step ? color.ink : color.rule }} />
            ))}
          </View>
          <T v="mono">STEP {step} OF 3</T>
        </View>
      }
      footer={<Button label={step < 3 ? 'Continue' : 'Submit application'} onPress={next} />}>
      {step === 1 && (
        <>
          <T v="title">About you</T>
          <T v="small" style={{ marginTop: 6, marginBottom: 26 }}>Every application is read by the membership committee.</T>
          <Field label="Full name" value={f.name} onChangeText={up('name')} autoComplete="name" />
          <Field label="City" value={f.city} onChangeText={up('city')} />
          <Field label="What you do" value={f.work} onChangeText={up('work')} />
          <T v="label" style={{ marginBottom: 10 }}>Add up to 6 photos</T>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>
            {Array.from({ length: 6 }).map((_, i) => (
              <Pressable
                key={i}
                accessibilityLabel={i < f.photos ? 'Photo ' + (i + 1) : 'Add a photo'}
                onPress={() => {
                  if (i >= f.photos) {
                    setF({ ...f, photos: Math.min(6, f.photos + 1) });
                    flash('Photo picker comes with the backend. Added a placeholder.');
                  }
                }}
                style={{
                  width: '31%', aspectRatio: 0.8, borderRadius: 14, alignItems: 'center', justifyContent: 'center',
                  backgroundColor: i < f.photos ? ['#1F3A2E', '#5A4630', '#2F4A5A', '#4B5D3A', '#6B3F3F', '#3E3550'][i] : 'transparent',
                  borderWidth: i < f.photos ? 0 : 1, borderStyle: 'dashed', borderColor: color.rule,
                }}>
                {i >= f.photos && <Text style={{ fontSize: 22, color: color.muted }}>+</Text>}
              </Pressable>
            ))}
          </View>
        </>
      )}

      {step === 2 && (
        <>
          <T v="title">Your game</T>
          <T v="small" style={{ marginTop: 6, marginBottom: 26 }}>There is no handicap requirement. We want to know how you play, not how well.</T>
          <Field label="Home club" value={f.club} onChangeText={up('club')} />
          <Field label="Handicap (optional)" value={f.hcp} onChangeText={(v) => up('hcp')(v.replace(/[^0-9.]/g, ''))} keyboardType="decimal-pad" />
          <Field label="About me" value={f.about} onChangeText={(v) => up('about')(v.slice(0, 300))} multiline placeholder="A few lines so members can get to know you" />
          <Field label="Your favourite round, ever" value={f.round} onChangeText={up('round')} multiline />
          <Pressable
            accessibilityRole="checkbox"
            accessibilityState={{ checked: f.host }}
            onPress={() => setF({ ...f, host: !f.host })}
            style={{ flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 6 }}>
            <View style={{ width: 22, height: 22, borderRadius: 6, borderWidth: 1, borderColor: f.host ? color.ink : color.rule, backgroundColor: f.host ? color.ink : 'transparent', alignItems: 'center', justifyContent: 'center' }}>
              {f.host && <Icon name="check" size={14} stroke={color.fog} width={2.2} />}
            </View>
            <T>I’m happy to host members at my club</T>
          </Pressable>
        </>
      )}

      {step === 3 && (
        <>
          <T v="title">Introductions</T>
          <T v="small" style={{ marginTop: 6, marginBottom: 26 }}>An introduction from a member helps, but isn’t required.</T>
          <Field label="Introduced by (optional)" value={f.introducedBy} onChangeText={up('introducedBy')} />
          <Field label="Instagram" value={f.instagram} onChangeText={up('instagram')} autoCapitalize="none" placeholder="@" />
          <Field label="LinkedIn" value={f.linkedin} onChangeText={up('linkedin')} autoCapitalize="none" placeholder="linkedin.com/in/" keyboardType="url" />
          <View style={{ backgroundColor: color.paperSoft, borderRadius: radius.button, padding: 14, marginTop: 4 }}>
            <Text style={{ fontFamily: font.sans, fontSize: 13, lineHeight: 19, color: color.muted }}>
              By applying you agree to keep members’ details private. Nothing shared in Casa Club leaves Casa Club.
            </Text>
          </View>
        </>
      )}
    </Screen>
  );
}
