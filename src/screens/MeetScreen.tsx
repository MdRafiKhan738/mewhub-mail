import React, { useEffect, useRef, useState } from 'react';
import { Platform, Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { Avatar, ScreenHeader } from '../components/ui';
import { MewCat } from '../components/MewCat';
import { colors, ui } from '../theme';
import { copyText } from '../utils';

type Phase = 'lobby' | 'live' | 'ended';
interface ChatMsg { id: string; from: string; text: string; }

const people = [
  { name: 'Sara', color: '#db2777', role: 'Product' },
  { name: 'Mixubites Team', color: '#9333ea', role: 'Client' },
  { name: 'Transpak HR', color: '#ef4444', role: 'HR' },
];
const captions = [
  'Sara: The Post Office UI is ready for final review.',
  'Mixubites: We would like to roll this out to our team.',
  'Sara: AI Agent summaries are working in every folder.',
];

function VideoView({ stream, mirror }: { stream: unknown; mirror?: boolean }) {
  const ref = useRef<{ srcObject?: unknown } | null>(null);
  useEffect(() => { if (ref.current) ref.current.srcObject = stream; }, [stream]);
  if (Platform.OS !== 'web' || !stream) return null;
  return React.createElement('video', {
    ref, autoPlay: true, playsInline: true, muted: mirror,
    style: {
      position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover',
      transform: mirror ? 'scaleX(-1)' : undefined, borderRadius: 20,
    },
  });
}

export function MeetScreen(props: { back: () => void; goHome: () => void; toast: (t: string) => void }) {
  const [phase, setPhase] = useState<Phase>('lobby');
  const [code, setCode] = useState('');
  const [room, setRoom] = useState('rasel-meet-2026');
  const [muted, setMuted] = useState(false);
  const [camera, setCamera] = useState(true);
  const [sharing, setSharing] = useState(false);
  const [hand, setHand] = useState(false);
  const [captionsOn, setCaptionsOn] = useState(true);
  const [panel, setPanel] = useState<'chat' | 'people' | null>(null);
  const [seconds, setSeconds] = useState(0);
  const [chat, setChat] = useState<ChatMsg[]>([{ id: 'c0', from: 'Sara', text: 'Hi Rasel, joining from MewHub 👋' }]);
  const [draft, setDraft] = useState('');
  const [stream, setStream] = useState<unknown>(null);
  const [shareStream, setShareStream] = useState<unknown>(null);
  const [camError, setCamError] = useState('');
  const streamRef = useRef<{ getTracks: () => { stop: () => void; enabled: boolean; kind: string }[] } | null>(null);
  const shareRef = useRef<{ getTracks: () => { stop: () => void }[] } | null>(null);

  const stopAll = () => {
    streamRef.current?.getTracks().forEach((t) => t.stop());
    shareRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null; shareRef.current = null;
    setStream(null); setShareStream(null); setSharing(false);
  };
  useEffect(() => stopAll, []);
  useEffect(() => {
    if (phase !== 'live') return;
    const id = setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => clearInterval(id);
  }, [phase]);

  const startCamera = async () => {
    if (Platform.OS !== 'web' || typeof navigator === 'undefined' || !navigator.mediaDevices?.getUserMedia) {
      setCamError('Camera preview opens in the web app / dev build.');
      return;
    }
    try {
      const s = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
      streamRef.current = s as never;
      setStream(s); setCamError('');
    } catch {
      setCamError('Camera/mic permission was not granted — you can still join with avatar.');
    }
  };
  const toggleMute = () => {
    const next = !muted; setMuted(next);
    streamRef.current?.getTracks().filter((t) => t.kind === 'audio').forEach((t) => { t.enabled = !next; });
  };
  const toggleCamera = () => {
    const next = !camera; setCamera(next);
    streamRef.current?.getTracks().filter((t) => t.kind === 'video').forEach((t) => { t.enabled = next; });
    if (next && !stream) void startCamera();
  };
  const toggleShare = async () => {
    if (sharing) {
      shareRef.current?.getTracks().forEach((t) => t.stop());
      shareRef.current = null; setShareStream(null); setSharing(false);
      props.toast('Screen share stopped');
      return;
    }
    const md = typeof navigator !== 'undefined' ? navigator.mediaDevices as unknown as { getDisplayMedia?: (o: object) => Promise<unknown> } : undefined;
    if (Platform.OS !== 'web' || !md?.getDisplayMedia) { props.toast('Screen share opens in the web app'); return; }
    try {
      const s = await md.getDisplayMedia({ video: true });
      shareRef.current = s as never; setShareStream(s); setSharing(true);
      props.toast('You are sharing your screen');
    } catch { props.toast('Screen share cancelled'); }
  };
  const join = (nextRoom: string) => {
    setRoom(nextRoom); setSeconds(0); setPhase('live');
    if (camera && !stream) void startCamera();
    props.toast(`Joined ${nextRoom}`);
  };
  const leave = () => { stopAll(); setPhase('ended'); };
  const copyLink = async () => {
    const link = `https://mewhub-mail.vercel.app/meet/${room}`;
    props.toast(await copyText(link) ? 'Meeting link copied' : link);
  };
  const sendChat = () => {
    if (!draft.trim()) return;
    setChat((c) => [...c, { id: `c${Date.now()}`, from: 'Md Rasel', text: draft.trim() }]);
    setDraft('');
    setTimeout(() => setChat((c) => [...c, { id: `c${Date.now()}s`, from: 'Sara', text: 'Got it — noted for the follow-up mail.' }]), 900);
  };
  const timer = `${String(Math.floor(seconds / 60)).padStart(2, '0')}:${String(seconds % 60).padStart(2, '0')}`;

  const control = (icon: string, label: string, onPress: () => void, active = false, danger = false) => (
    <Pressable key={label} onPress={onPress} accessibilityLabel={label} style={{ alignItems: 'center', gap: 4, width: 44, flex: 'none' as never }}>
      <View style={{
        width: 46, height: 46, borderRadius: 23, alignItems: 'center', justifyContent: 'center',
        backgroundColor: danger ? colors.red : active ? '#fff' : 'rgba(255,255,255,0.22)',
      }}>
        <Ionicons name={icon as never} size={22} color={active && !danger ? colors.deep : '#fff'} />
      </View>
      <Text style={{ color: '#fff', fontSize: 10.5, fontWeight: '800' }}>{label}</Text>
    </Pressable>
  );

  if (phase === 'ended') {
    return (
      <View style={ui.screen}>
        <ScreenHeader title="Meet" onBack={props.goHome} />
        <ScrollView contentContainerStyle={ui.scroll} showsVerticalScrollIndicator={false}>
          <LinearGradient colors={['#312e81', '#7c3aed', '#ec4899']} style={{ borderRadius: 28, padding: 28, alignItems: 'center' }}>
            <MewCat size={72} />
            <Text style={{ color: '#fff', fontSize: 22, fontWeight: '900', marginTop: 12 }}>Meeting ended</Text>
            <Text style={{ color: '#ede9fe', marginTop: 4 }}>{room} · {timer}</Text>
          </LinearGradient>
          <Pressable onPress={() => join(room)} style={[ui.primaryBtn, { marginTop: 16 }]}>
            <Text style={ui.primaryText}>Rejoin meeting</Text>
          </Pressable>
          <Pressable onPress={props.goHome} style={[ui.ghostBtn, { marginTop: 11 }]}>
            <Text style={ui.ghostText}>Back to Post Office</Text>
          </Pressable>
        </ScrollView>
      </View>
    );
  }

  return (
    <View style={ui.screen}>
      <ScreenHeader title="Meet" onBack={phase === 'live' ? leave : props.back} />
      <ScrollView contentContainerStyle={[ui.scroll, { paddingTop: 4 }]} showsVerticalScrollIndicator={false}>
        <LinearGradient colors={['#1e1b4b', '#4c1d95', '#7c3aed']} style={{ borderRadius: 28, padding: 18 }}>
          <View style={[ui.row, { gap: 8 }]}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: phase === 'live' ? colors.red : 'rgba(255,255,255,0.2)', borderRadius: 999, paddingHorizontal: 10, paddingVertical: 4 }}>
              <View style={{ width: 7, height: 7, borderRadius: 4, backgroundColor: '#fff' }} />
              <Text style={{ color: '#fff', fontWeight: '900', fontSize: 12 }}>{phase === 'live' ? `LIVE · ${timer}` : 'Lobby'}</Text>
            </View>
            <Text numberOfLines={1} style={{ color: '#ede9fe', fontWeight: '700', flex: 1 }}>{room}</Text>
            <Pressable onPress={copyLink} hitSlop={8} accessibilityLabel="Copy meeting link">
              <Ionicons name="link-outline" size={21} color="#fff" />
            </Pressable>
          </View>

          {/* Stage: share > self camera > avatar */}
          <View style={{ height: 240, borderRadius: 20, overflow: 'hidden', backgroundColor: '#2e1065', marginTop: 14, alignItems: 'center', justifyContent: 'center' }}>
            {sharing && shareStream ? <VideoView stream={shareStream} />
              : camera && stream ? <VideoView stream={stream} mirror />
              : (
                <View style={{ alignItems: 'center', gap: 10 }}>
                  <Avatar name="Md Rasel" size={92} photo />
                  <Text style={{ color: '#fff', fontWeight: '900' }}>Md Rasel {muted ? '· Muted' : ''}</Text>
                  {camError ? <Text style={{ color: '#ddd6fe', fontSize: 12, textAlign: 'center', paddingHorizontal: 18 }}>{camError}</Text> : null}
                </View>
              )}
            {hand ? (
              <View style={{ position: 'absolute', top: 10, right: 10, backgroundColor: '#f59e0b', borderRadius: 999, paddingHorizontal: 10, paddingVertical: 5 }}>
                <Text style={{ fontWeight: '900', color: '#451a03', fontSize: 12 }}>✋ Hand raised</Text>
              </View>
            ) : null}
            {phase === 'live' && captionsOn ? (
              <View style={{ position: 'absolute', left: 10, right: 10, bottom: 10, backgroundColor: 'rgba(0,0,0,0.62)', borderRadius: 12, paddingHorizontal: 12, paddingVertical: 8 }}>
                <Text style={{ color: '#fff', fontSize: 13, fontWeight: '700' }}>{captions[Math.floor(seconds / 6) % captions.length]}</Text>
              </View>
            ) : null}
          </View>

          {phase === 'live' ? (
            <View style={{ flexDirection: 'row', gap: 10, marginTop: 12 }}>
              {people.map((person, i) => (
                <View key={person.name} style={{
                  flex: 1, height: 92, borderRadius: 18, backgroundColor: 'rgba(255,255,255,0.13)',
                  alignItems: 'center', justifyContent: 'center', gap: 5,
                  borderWidth: i === Math.floor(seconds / 6) % people.length ? 2.5 : 0, borderColor: '#4ade80',
                }}>
                  <Avatar name={person.name} size={44} color={person.color} />
                  <Text numberOfLines={1} style={{ color: '#fff', fontSize: 11, fontWeight: '800', paddingHorizontal: 4 }}>{person.name}</Text>
                </View>
              ))}
            </View>
          ) : null}

          <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginTop: 18, flexWrap: 'nowrap' }}>
            {control(muted ? 'mic-off' : 'mic', muted ? 'Unmute' : 'Mute', toggleMute, muted)}
            {control(camera ? 'videocam' : 'videocam-off', 'Camera', toggleCamera, !camera)}
            {phase === 'live' ? control(sharing ? 'stop-circle' : 'desktop-outline', 'Share', toggleShare, sharing) : null}
            {phase === 'live' ? control('hand-left-outline', 'Raise', () => { setHand(!hand); props.toast(hand ? 'Hand lowered' : 'Hand raised'); }, hand) : null}
            {phase === 'live' ? control('chatbubble-outline', 'Chat', () => setPanel(panel === 'chat' ? null : 'chat'), panel === 'chat') : null}
            {phase === 'live' ? control('people-outline', 'People', () => setPanel(panel === 'people' ? null : 'people'), panel === 'people') : null}
            {phase === 'live' ? control('call', 'Leave', leave, false, true) : null}
          </View>
        </LinearGradient>

        {phase === 'lobby' ? (
          <>
            <Pressable onPress={() => join('rasel-meet-2026')}
              style={[ui.primaryBtn, { marginTop: 16, flexDirection: 'row', gap: 8 }]}>
              <Ionicons name="videocam" size={20} color="#fff" />
              <Text style={ui.primaryText}>Start instant meeting</Text>
            </Pressable>
            <Pressable onPress={() => void startCamera()} style={[ui.ghostBtn, { marginTop: 11, flexDirection: 'row', gap: 8 }]}>
              <Ionicons name="camera-outline" size={19} color={colors.deep} />
              <Text style={ui.ghostText}>{stream ? 'Camera preview on' : 'Test camera & mic'}</Text>
            </Pressable>
            <View style={[ui.card, { marginTop: 14, gap: 12 }]}>
              <Text style={ui.h2}>Join with code</Text>
              <TextInput value={code} onChangeText={setCode} placeholder="e.g. rasel-meet-2026"
                autoCapitalize="none" placeholderTextColor={colors.muted} style={ui.input}
                onSubmitEditing={() => code.trim() && join(code.trim())} />
              <Pressable disabled={!code.trim()} onPress={() => join(code.trim())}
                style={[ui.ghostBtn, { opacity: code.trim() ? 1 : 0.45 }]}>
                <Text style={ui.ghostText}>Join meeting</Text>
              </Pressable>
            </View>
            <View style={[ui.card, { marginTop: 14, gap: 12 }]}>
              <Text style={ui.h2}>Upcoming</Text>
              {[
                ['Mixubites partnership call', 'Thu · 3:00 PM · Sara, Mixubites Team'],
                ['Team standup', 'Tomorrow · 10:00 AM · MewHub Team'],
              ].map(([title, sub]) => (
                <View key={title} style={[ui.row, { gap: 12 }]}>
                  <View style={{ width: 46, height: 46, borderRadius: 15, backgroundColor: colors.soft, alignItems: 'center', justifyContent: 'center' }}>
                    <Ionicons name="videocam-outline" size={22} color={colors.purple} />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={{ fontWeight: '900', color: colors.ink }}>{title}</Text>
                    <Text style={ui.muted}>{sub}</Text>
                  </View>
                  <Pressable onPress={() => join('rasel-meet-2026')} style={{ backgroundColor: colors.purple, borderRadius: 12, paddingHorizontal: 14, paddingVertical: 9 }}>
                    <Text style={{ color: '#fff', fontWeight: '900', fontSize: 13 }}>Join</Text>
                  </Pressable>
                </View>
              ))}
            </View>
          </>
        ) : null}

        {phase === 'live' && panel === 'people' ? (
          <View style={[ui.card, { marginTop: 14, gap: 12 }]}>
            <Text style={ui.h2}>In this meeting · 4</Text>
            {[{ name: 'Md Rasel (you)', color: '#312e81', role: muted ? 'Muted' : 'Mic on' }, ...people].map((person) => (
              <View key={person.name} style={[ui.row, { gap: 12 }]}>
                <Avatar name={person.name} size={44} color={person.color} photo={person.name.startsWith('Md')} />
                <View style={{ flex: 1 }}>
                  <Text style={{ fontWeight: '900', color: colors.ink }}>{person.name}</Text>
                  <Text style={ui.muted}>{person.role}</Text>
                </View>
                <Ionicons name="mic-outline" size={19} color={colors.purple} />
              </View>
            ))}
            <Pressable onPress={() => setCaptionsOn(!captionsOn)} style={ui.ghostBtn}>
              <Text style={ui.ghostText}>{captionsOn ? 'Turn captions off' : 'Turn captions on'}</Text>
            </Pressable>
          </View>
        ) : null}

        {phase === 'live' && panel === 'chat' ? (
          <View style={[ui.card, { marginTop: 14, gap: 10 }]}>
            <Text style={ui.h2}>Meeting chat</Text>
            {chat.map((msg) => (
              <View key={msg.id} style={{ alignSelf: msg.from === 'Md Rasel' ? 'flex-end' : 'flex-start', maxWidth: '88%', backgroundColor: msg.from === 'Md Rasel' ? colors.purple : colors.soft, borderRadius: 16, padding: 11 }}>
                <Text style={{ fontSize: 11, fontWeight: '900', color: msg.from === 'Md Rasel' ? '#ddd6fe' : colors.purple }}>{msg.from}</Text>
                <Text style={{ color: msg.from === 'Md Rasel' ? '#fff' : colors.ink, marginTop: 2 }}>{msg.text}</Text>
              </View>
            ))}
            <View style={[ui.row, { gap: 9 }]}>
              <TextInput value={draft} onChangeText={setDraft} placeholder="Message everyone…"
                placeholderTextColor={colors.muted} style={[ui.input, { flex: 1 }]} onSubmitEditing={sendChat} />
              <Pressable onPress={sendChat} accessibilityLabel="Send chat" style={{ width: 50, height: 50, borderRadius: 16, backgroundColor: colors.purple, alignItems: 'center', justifyContent: 'center' }}>
                <Ionicons name="send" size={20} color="#fff" />
              </Pressable>
            </View>
          </View>
        ) : null}
      </ScrollView>
    </View>
  );
}
