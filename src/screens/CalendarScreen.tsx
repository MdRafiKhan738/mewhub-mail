import React, { useState } from 'react';
import { Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { ScreenHeader } from '../components/ui';
import { colors, ui } from '../theme';
import { uid } from '../utils';
import type { EventItem, Screen } from '../types';

const days = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];

export function CalendarScreen(props: {
  back: () => void;
  events: EventItem[];
  setEvents: (e: EventItem[]) => void;
  toast: (t: string) => void;
  go: (s: Screen) => void;
}) {
  const [selected, setSelected] = useState(30);
  const [monthOffset, setMonthOffset] = useState(0);
  const base = new Date(2026, 11 + monthOffset, 1);
  const monthName = base.toLocaleString('en', { month: 'long', year: 'numeric' });
  const daysInMonth = new Date(base.getFullYear(), base.getMonth() + 1, 0).getDate();
  const firstWeekday = base.getDay();
  const [title, setTitle] = useState('');
  const add = () => {
    if (!title.trim()) return;
    props.setEvents([{ id: uid(), title: title.trim(), when: `${monthName.split(' ')[0].slice(0, 3)} ${selected} · 11:00 AM`, place: 'MewHub Meet' }, ...props.events]);
    setTitle('');
    props.toast('Event added to calendar');
  };
  return (
    <View style={ui.screen}>
      <ScreenHeader title="Calendar" onBack={props.back} />
      <ScrollView contentContainerStyle={[ui.scroll, { paddingTop: 4 }]} showsVerticalScrollIndicator={false}>
        <View style={ui.card}>
          <View style={ui.row}>
            <Pressable onPress={() => setMonthOffset(monthOffset - 1)} hitSlop={8} accessibilityLabel="Previous month">
              <Ionicons name="chevron-back" size={22} color={colors.purple} />
            </Pressable>
            <Text style={[ui.h2, { flex: 1, textAlign: 'center' }]}>{monthName}</Text>
            <Pressable onPress={() => setMonthOffset(monthOffset + 1)} hitSlop={8} accessibilityLabel="Next month">
              <Ionicons name="chevron-forward" size={22} color={colors.purple} />
            </Pressable>
          </View>
          <View style={{ flexDirection: 'row', marginTop: 14 }}>
            {days.map((d, i) => <Text key={i} style={{ flex: 1, textAlign: 'center', fontWeight: '900', color: colors.muted }}>{d}</Text>)}
          </View>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', marginTop: 8 }}>
            {[...Array.from({ length: firstWeekday }, () => 0), ...Array.from({ length: daysInMonth }, (_, i) => i + 1)].map((day, idx) => day === 0 ? <View key={`blank-${idx}`} style={{ width: '14.28%', aspectRatio: 1 }} /> : (
              <Pressable key={day} onPress={() => setSelected(day)}
                style={{ width: '14.28%', aspectRatio: 1, alignItems: 'center', justifyContent: 'center' }}>
                <View style={{
                  width: 38, height: 38, borderRadius: 19, alignItems: 'center', justifyContent: 'center',
                  backgroundColor: selected === day ? colors.purple : day === 30 ? colors.soft : 'transparent',
                }}>
                  <Text style={{ fontWeight: '800', color: selected === day ? '#fff' : colors.ink }}>{day}</Text>
                </View>
                {[30, 31].includes(day) ? <View style={{ width: 5, height: 5, borderRadius: 3, backgroundColor: colors.pink, marginTop: 1 }} /> : null}
              </Pressable>
            ))}
          </View>
        </View>

        <View style={[ui.row, { gap: 10, marginTop: 14 }]}>
          <TextInput value={title} onChangeText={setTitle} placeholder={`New event on ${monthName.split(' ')[0].slice(0, 3)} ${selected}…`}
            placeholderTextColor={colors.muted} style={[ui.input, { flex: 1 }]} onSubmitEditing={add} />
          <Pressable onPress={add} style={[ui.primaryBtn, { paddingHorizontal: 18 }]}>
            <Ionicons name="add" size={22} color="#fff" />
          </Pressable>
        </View>

        <Text style={[ui.h2, { marginTop: 18, marginBottom: 10 }]}>Upcoming</Text>
        <View style={{ gap: 11 }}>
          {props.events.map((event) => (
            <View key={event.id} style={[ui.card, ui.row, { gap: 12 }]}>
              <View style={{ width: 48, height: 48, borderRadius: 16, backgroundColor: colors.soft, alignItems: 'center', justifyContent: 'center' }}>
                <Ionicons name="calendar-outline" size={24} color={colors.purple} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={{ fontWeight: '900', color: colors.ink, fontSize: 15.5 }}>{event.title}</Text>
                <Text style={ui.muted}>{event.when} · {event.place}</Text>
              </View>
              {event.place.includes('Meet') ? (
                <Pressable onPress={() => props.go('meet')} style={{ backgroundColor: colors.purple, borderRadius: 11, paddingHorizontal: 12, paddingVertical: 8 }}>
                  <Text style={{ color: '#fff', fontWeight: '900', fontSize: 12.5 }}>Join</Text>
                </Pressable>
              ) : null}
              <Pressable onPress={() => { props.setEvents(props.events.filter((e) => e.id !== event.id)); props.toast('Event removed'); }} hitSlop={8}>
                <Ionicons name="trash-outline" size={20} color={colors.red} />
              </Pressable>
            </View>
          ))}
        </View>
      </ScrollView>
    </View>
  );
}
