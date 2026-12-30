import React, { useState } from 'react';
import { Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { ScreenHeader } from '../components/ui';
import { colors, ui } from '../theme';
import { uid } from '../utils';
import type { TaskItem } from '../types';

export function TasksScreen(props: {
  back: () => void;
  tasks: TaskItem[];
  setTasks: (t: TaskItem[]) => void;
  toast: (t: string) => void;
}) {
  const [title, setTitle] = useState('');
  const [filter, setFilter] = useState<'all' | 'active' | 'done'>('all');
  const done = props.tasks.filter((t) => t.done).length;
  const add = () => {
    if (!title.trim()) return;
    props.setTasks([{ id: uid(), title: title.trim(), due: 'Today', done: false }, ...props.tasks]);
    setTitle('');
    props.toast('Task added');
  };
  return (
    <View style={ui.screen}>
      <ScreenHeader title="Tasks" onBack={props.back} />
      <ScrollView contentContainerStyle={[ui.scroll, { paddingTop: 4 }]} showsVerticalScrollIndicator={false}>
        <View style={[ui.card, ui.row, { gap: 12 }]}>
          <Ionicons name="checkbox" size={34} color={colors.purple} />
          <View style={{ flex: 1 }}>
            <Text style={ui.h2}>{done} of {props.tasks.length} done</Text>
            <Text style={ui.muted}>Mail tasks, follow-ups and reminders.</Text>
          </View>
        </View>
        <View style={[ui.row, { gap: 10, marginTop: 14 }]}>
          <TextInput value={title} onChangeText={setTitle} placeholder="Add a task…"
            placeholderTextColor={colors.muted} style={[ui.input, { flex: 1 }]} onSubmitEditing={add} />
          <Pressable onPress={add} style={[ui.primaryBtn, { paddingHorizontal: 18 }]}>
            <Ionicons name="add" size={22} color="#fff" />
          </Pressable>
        </View>
        <View style={{ flexDirection: 'row', gap: 9, marginTop: 16 }}>
          {(['all', 'active', 'done'] as const).map((f) => (
            <Pressable key={f} onPress={() => setFilter(f)}
              style={{ paddingHorizontal: 16, paddingVertical: 9, borderRadius: 999, backgroundColor: filter === f ? colors.purple : '#fff', borderWidth: 1, borderColor: colors.line }}>
              <Text style={{ fontWeight: '900', color: filter === f ? '#fff' : colors.ink, textTransform: 'capitalize' }}>{f}</Text>
            </Pressable>
          ))}
          {done > 0 ? (
            <Pressable onPress={() => { props.setTasks(props.tasks.filter((t) => !t.done)); props.toast('Completed tasks cleared'); }}
              style={{ paddingHorizontal: 14, paddingVertical: 9, borderRadius: 999, backgroundColor: colors.soft }}>
              <Text style={{ fontWeight: '900', color: colors.deep }}>Clear done</Text>
            </Pressable>
          ) : null}
        </View>
        <View style={{ gap: 11, marginTop: 14 }}>
          {props.tasks.filter((t) => filter === 'all' || (filter === 'done') === t.done).map((task) => (
            <View key={task.id} style={[ui.card, ui.row, { gap: 12 }]}>
              <Pressable
                onPress={() => props.setTasks(props.tasks.map((t) => t.id === task.id ? { ...t, done: !t.done } : t))}
                hitSlop={8}
              >
                <Ionicons name={task.done ? 'checkmark-circle' : 'ellipse-outline'} size={28} color={task.done ? colors.green : colors.purple} />
              </Pressable>
              <View style={{ flex: 1 }}>
                <Text style={{ fontWeight: '800', color: colors.ink, fontSize: 15, textDecorationLine: task.done ? 'line-through' : 'none' }}>
                  {task.title}
                </Text>
                <Text style={ui.muted}>{task.due}</Text>
              </View>
              <Pressable onPress={() => { props.setTasks(props.tasks.filter((t) => t.id !== task.id)); props.toast('Task deleted'); }} hitSlop={8}>
                <Ionicons name="trash-outline" size={20} color={colors.red} />
              </Pressable>
            </View>
          ))}
        </View>
      </ScrollView>
    </View>
  );
}
