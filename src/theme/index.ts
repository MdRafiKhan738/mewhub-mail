import { StyleSheet } from 'react-native';

export const colors = {
  purple: '#7c3aed',
  deep: '#4c1d95',
  violet: '#8b5cf6',
  pink: '#ec4899',
  ink: '#1e1033',
  muted: '#6b6280',
  bg: '#f7f2ff',
  card: '#ffffff',
  line: '#eadfff',
  soft: '#f1e9ff',
  green: '#22c55e',
  amber: '#f59e0b',
  red: '#ef4444',
};

export const ui = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg },
  scroll: { paddingHorizontal: 16, paddingTop: 14, paddingBottom: 118 },
  h1: { fontSize: 27, fontWeight: '900', color: colors.ink, letterSpacing: -0.5 },
  h2: { fontSize: 19, fontWeight: '900', color: colors.ink },
  body: { fontSize: 14, lineHeight: 20, color: colors.ink },
  muted: { fontSize: 13, lineHeight: 18, color: colors.muted },
  card: {
    backgroundColor: colors.card, borderRadius: 22, borderWidth: 1,
    borderColor: colors.line, padding: 16,
    shadowColor: '#7c3aed', shadowOpacity: 0.08, shadowRadius: 14,
    shadowOffset: { width: 0, height: 6 }, elevation: 2,
  },
  input: {
    backgroundColor: '#fff', borderWidth: 1, borderColor: colors.line,
    borderRadius: 16, paddingHorizontal: 14, paddingVertical: 12,
    fontSize: 15, color: colors.ink,
  },
  primaryBtn: {
    backgroundColor: colors.purple, borderRadius: 16, paddingVertical: 14,
    alignItems: 'center', justifyContent: 'center',
  },
  primaryText: { color: '#fff', fontWeight: '900', fontSize: 15 },
  ghostBtn: {
    backgroundColor: colors.soft, borderRadius: 16, paddingVertical: 13,
    alignItems: 'center', justifyContent: 'center',
  },
  ghostText: { color: colors.deep, fontWeight: '800', fontSize: 14 },
  row: { flexDirection: 'row', alignItems: 'center' },
});
