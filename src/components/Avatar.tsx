import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { colors, fontSize, borderRadius } from '../theme';

interface AvatarProps {
  name: string;
  size?: 'small' | 'medium' | 'large';
  type?: 'person' | 'company';
}

const sizeMap = {
  small: 40,
  medium: 52,
  large: 72,
};

const fontSizeMap = {
  small: fontSize.md,
  medium: fontSize.lg,
  large: fontSize.xxl,
};

export const Avatar: React.FC<AvatarProps> = ({
  name,
  size = 'medium',
  type = 'person'
}) => {
  const initial = name.charAt(0).toUpperCase();
  const dimension = sizeMap[size];
  const textSize = fontSizeMap[size];

  const gradientColors = type === 'company'
    ? colors.gradientOcean
    : colors.gradientPrimary;

  return (
    <LinearGradient
      colors={gradientColors}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={[
        styles.container,
        {
          width: dimension,
          height: dimension,
          borderRadius: dimension / 2,
        },
      ]}
    >
      <Text style={[styles.initial, { fontSize: textSize }]}>{initial}</Text>
    </LinearGradient>
  );
};

const styles = StyleSheet.create({
  container: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  initial: {
    color: colors.textOnGradient,
    fontWeight: '600',
  },
});
