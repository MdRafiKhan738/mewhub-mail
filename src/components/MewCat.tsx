import React from 'react';
import { StyleSheet, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';

/** MewHub AI Agent cat mark — drawn with views, no emoji. */
export function MewCat({ size = 34 }: { size?: number }) {
  const eye = Math.max(4, size * 0.13);
  return (
    <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
      <View style={[s.ear, { left: size * 0.08, borderBottomColor: '#7c3aed', borderLeftWidth: size * 0.13, borderRightWidth: size * 0.13, borderBottomWidth: size * 0.24 }]} />
      <View style={[s.ear, { right: size * 0.08, borderBottomColor: '#ec4899', borderLeftWidth: size * 0.13, borderRightWidth: size * 0.13, borderBottomWidth: size * 0.24 }]} />
      <LinearGradient colors={['#312e81', '#6d28d9']} style={{
        width: size * 0.86, height: size * 0.74, borderRadius: size * 0.34,
        marginTop: size * 0.16, alignItems: 'center', justifyContent: 'center',
      }}>
        <View style={{ flexDirection: 'row', gap: size * 0.2 }}>
          <View style={{ width: eye, height: eye * 1.25, borderRadius: eye, backgroundColor: '#22d3ee' }} />
          <View style={{ width: eye, height: eye * 1.25, borderRadius: eye, backgroundColor: '#22d3ee' }} />
        </View>
        <View style={{ width: size * 0.22, height: 2.5, borderRadius: 2, backgroundColor: '#f9a8d4', marginTop: size * 0.1 }} />
      </LinearGradient>
      <View style={{ position: 'absolute', right: 0, top: 0, width: size * 0.2, height: size * 0.2, borderRadius: size * 0.1, backgroundColor: '#fbbf24' }} />
    </View>
  );
}

const s = StyleSheet.create({
  ear: { position: 'absolute', top: 0, width: 0, height: 0, borderLeftColor: 'transparent', borderRightColor: 'transparent' },
});
