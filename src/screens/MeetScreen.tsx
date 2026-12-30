import React, { useState } from 'react';
import { Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { Avatar, ScreenHeader } from '../components/ui';
import { colors, ui } from '../theme';

export function MeetScreen(props: { back: () => void; toast: (t: string) => void }) {
  const [code, setCode] = useState('');
  const [live, setLive] = useState(false);
  const [muted, setMuted] = useState(false);
  const [camera, setCamera] = useState(true);
  return (
    <View style={ui.screen}>
      <ScreenHeader title="Meet" onBack={props.back} />
      <ScrollView contentContainerStyle={[ui.scroll, { paddingTop: 4 }]} showsVerticalScrollIndicator={false}>
        <LinearGradient colors={['#312e81', '#7c3aed', '#ec4899']} style={{ borderRadius: 28, padding: 24, alignItems: 'center' }}>
          <View style={{ flexDirection: 'row', gap: 14 }}>
            <Avatar name="Md Rasel" size={76} color="#1e1b4b" />
            <Avatar name="Sara" size={76} color="#db2777" />
          </View>
          <Text style={{ color: '#fff', fontSize: 21, fontWeight: '900', marginTop: 16 }}>
            {live ? 'You are in the meeting' : 'MewHub Meet'}
          </Text>
          <Text style={{ color: '#ede9fe', marginTop: 4 }}>
            {live ? `rasel-meet-2026 · ${muted ? 'Muted' : 'Mic on'} · Camera ${camera ? 'on' : 'off'}` : 'Video meetings from your Post Office'}
          </Text>
          {live ? (
            <View style={{ flexDirection: 'row', gap: 14, marginTop: 20 }}>
              <Pressable onPress={() => setMuted(!muted)} style={btn}>
                <Ionicons name={muted ? 'mic-off' : 'mic'} size={24} color="#fff" />
              </Pressable>
              <Pressable onPress={() => setCamera(!camera)} style={btn}>
                <Ionicons name={camera ? 'videocam' : 'videocam-off'} size={24} color="#fff" />
              </Pressable>
              <Pressable onPress={() => { setLive(false); props.toast('Meeting ended'); }} style={[btn, { backgroundColor: colors.red }]}>
                <Ionicons name="call" size={24} color="#fff" style={{ transform: [{ rotate: '135deg' }] }} />
              </Pressable>
            </View>
          ) : null}
        </LinearGradient>

        {!live ? (
          <>
            <Pressable onPress={() => { setLive(true); props.toast('Meeting started — link copied'); }}
              style={[ui.primaryBtn, { marginTop: 16, flexDirection: 'row', gap: 8 }]}>
              <Ionicons name="videocam" size={20} color="#fff" />
              <Text style={ui.primaryText}>Start instant meeting</Text>
            </Pressable>
            <View style={[ui.card, { marginTop: 14, gap: 12 }]}>
              <Text style={ui.h2}>Join with code</Text>
              <TextInput value={code} onChangeText={setCode} placeholder="e.g. rasel-meet-2026"
                autoCapitalize="none" placeholderTextColor={colors.muted} style={ui.input} />
              <Pressable disabled={!code.trim()} onPress={() => { setLive(true); props.toast(`Joined ${code.trim()}`); }}
                style={[ui.ghostBtn, { opacity: code.trim() ? 1 : 0.45 }]}>
                <Text style={ui.ghostText}>Join meeting</Text>
              </Pressable>
            </View>
          </>
        ) : null}
      </ScrollView>
    </View>
  );
}

const btn = {
  width: 56, height: 56, borderRadius: 28, backgroundColor: 'rgba(255,255,255,0.22)',
  alignItems: 'center' as const, justifyContent: 'center' as const,
};
