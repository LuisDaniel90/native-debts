import React from 'react';
import { TouchableOpacity, Text, StyleSheet, ViewStyle, ActivityIndicator } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { colors, fontSize, borderRadius, spacing, shadows } from '../theme';

type GradientType = 'primary' | 'success' | 'danger' | 'warning' | 'dark';

interface GradientButtonProps {
  title: string;
  onPress: () => void;
  gradient?: GradientType;
  disabled?: boolean;
  loading?: boolean;
  style?: ViewStyle;
  fullWidth?: boolean;
  size?: 'small' | 'medium' | 'large';
}

const gradientMap: Record<GradientType, readonly [string, string]> = {
  primary: colors.gradientPrimary,
  success: colors.gradientSuccess,
  danger: colors.gradientDanger,
  warning: colors.gradientWarning,
  dark: colors.gradientDark,
};

const sizeStyles = {
  small: {
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
    fontSize: fontSize.sm,
  },
  medium: {
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.lg,
    fontSize: fontSize.md,
  },
  large: {
    paddingVertical: spacing.lg,
    paddingHorizontal: spacing.xl,
    fontSize: fontSize.lg,
  },
};

export const GradientButton: React.FC<GradientButtonProps> = ({
  title,
  onPress,
  gradient = 'primary',
  disabled = false,
  loading = false,
  style,
  fullWidth = false,
  size = 'medium',
}) => {
  const gradientColors = gradientMap[gradient];
  const sizeStyle = sizeStyles[size];

  return (
    <TouchableOpacity
      onPress={onPress}
      disabled={disabled || loading}
      activeOpacity={0.8}
      style={[fullWidth && styles.fullWidth, style]}
    >
      <LinearGradient
        colors={disabled ? [colors.textMuted, colors.textLight] : gradientColors}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 0 }}
        style={[
          styles.gradient,
          shadows.medium,
          {
            paddingVertical: sizeStyle.paddingVertical,
            paddingHorizontal: sizeStyle.paddingHorizontal,
          },
        ]}
      >
        {loading ? (
          <ActivityIndicator color={colors.white} size="small" />
        ) : (
          <Text style={[styles.text, { fontSize: sizeStyle.fontSize }]}>
            {title}
          </Text>
        )}
      </LinearGradient>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  fullWidth: {
    width: '100%',
  },
  gradient: {
    borderRadius: borderRadius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  text: {
    color: colors.textOnGradient,
    fontWeight: '600',
  },
});
