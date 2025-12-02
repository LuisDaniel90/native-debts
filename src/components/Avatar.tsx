import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { PersonType } from '../types';

interface AvatarProps {
  name: string;
  size?: 'small' | 'medium' | 'large';
  type?: PersonType;
}

const sizes = {
  small: { container: 32, text: 14 },
  medium: { container: 44, text: 18 },
  large: { container: 80, text: 32 },
};

export const Avatar: React.FC<AvatarProps> = ({ name, size = 'medium', type = 'person' }) => {
  const initial = name.charAt(0).toUpperCase();
  const sizeStyle = sizes[size];
  const bgColor = type === 'company' ? '#3B82F6' : '#6366F1';

  return (
    <View style={[
      styles.container,
      {
        width: sizeStyle.container,
        height: sizeStyle.container,
        borderRadius: sizeStyle.container / 2,
        backgroundColor: bgColor,
      }
    ]}>
      <Text style={[styles.text, { fontSize: sizeStyle.text }]}>{initial}</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  text: {
    color: '#FFFFFF',
    fontWeight: '600',
  },
});
