import React from 'react';
import { TouchableOpacity, Text, ActivityIndicator, StyleSheet, ViewStyle } from 'react-native';

type ButtonVariant = 'primary' | 'success' | 'danger' | 'warning' | 'dark' | 'outline';
type ButtonSize = 'small' | 'medium' | 'large';

interface ButtonProps {
  title: string;
  onPress: () => void;
  variant?: ButtonVariant;
  disabled?: boolean;
  loading?: boolean;
  fullWidth?: boolean;
  size?: ButtonSize;
  style?: ViewStyle;
}

const variantColors: Record<ButtonVariant, { bg: string; text: string; disabled: string }> = {
  primary: { bg: '#6366F1', text: '#FFFFFF', disabled: '#D1D5DB' },
  success: { bg: '#10B981', text: '#FFFFFF', disabled: '#D1D5DB' },
  danger: { bg: '#EF4444', text: '#FFFFFF', disabled: '#D1D5DB' },
  warning: { bg: '#F59E0B', text: '#FFFFFF', disabled: '#D1D5DB' },
  dark: { bg: '#111827', text: '#FFFFFF', disabled: '#D1D5DB' },
  outline: { bg: 'transparent', text: '#374151', disabled: '#F3F4F6' },
};

const sizePadding: Record<ButtonSize, { vertical: number; horizontal: number; fontSize: number }> = {
  small: { vertical: 8, horizontal: 16, fontSize: 14 },
  medium: { vertical: 12, horizontal: 20, fontSize: 16 },
  large: { vertical: 16, horizontal: 24, fontSize: 18 },
};

export const Button: React.FC<ButtonProps> = ({
  title,
  onPress,
  variant = 'primary',
  disabled = false,
  loading = false,
  fullWidth = false,
  size = 'medium',
  style,
}) => {
  const colors = variantColors[variant];
  const padding = sizePadding[size];
  const isDisabled = disabled || loading;

  return (
    <TouchableOpacity
      onPress={onPress}
      disabled={isDisabled}
      activeOpacity={0.8}
      style={[
        styles.button,
        {
          backgroundColor: isDisabled ? colors.disabled : colors.bg,
          paddingVertical: padding.vertical,
          paddingHorizontal: padding.horizontal,
          width: fullWidth ? '100%' : undefined,
          borderWidth: variant === 'outline' ? 1 : 0,
          borderColor: '#D1D5DB',
        },
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator color="#FFFFFF" size="small" />
      ) : (
        <Text style={[styles.text, { color: colors.text, fontSize: padding.fontSize }]}>
          {title}
        </Text>
      )}
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  button: {
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  text: {
    fontWeight: '600',
  },
});
