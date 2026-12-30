import React from 'react';
import { Image } from 'react-native';

/** MewHub AI Agent cat avatar — proper image asset, same everywhere. */
export function MewCat({ size = 34 }: { size?: number }) {
  return (
    <Image
      source={require('../../assets/mewcat.png')}
      style={{ width: size, height: size }}
      resizeMode="contain"
      accessibilityLabel="AI Agent"
    />
  );
}
