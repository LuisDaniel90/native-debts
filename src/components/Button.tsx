import React from 'react';
import { TouchableOpacity, Text, ActivityIndicator, ViewStyle } from 'react-native';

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

const variantClasses: Record<ButtonVariant, { bg: string; text: string; disabled: string }> = {
  primary: { bg: 'bg-primary', text: 'text-white', disabled: 'bg-gray-300' },
  success: { bg: 'bg-emerald-500', text: 'text-white', disabled: 'bg-gray-300' },
  danger: { bg: 'bg-red-500', text: 'text-white', disabled: 'bg-gray-300' },
  warning: { bg: 'bg-amber-500', text: 'text-white', disabled: 'bg-gray-300' },
  dark: { bg: 'bg-gray-900', text: 'text-white', disabled: 'bg-gray-300' },
  outline: { bg: 'bg-transparent border border-gray-300', text: 'text-gray-700', disabled: 'bg-gray-100' },
};

const sizeClasses: Record<ButtonSize, { container: string; text: string }> = {
  small: { container: 'py-2 px-4', text: 'text-sm' },
  medium: { container: 'py-3 px-5', text: 'text-base' },
  large: { container: 'py-4 px-6', text: 'text-lg' },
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
  const variantStyle = variantClasses[variant];
  const sizeStyle = sizeClasses[size];
  const isDisabled = disabled || loading;

  return (
    <TouchableOpacity
      onPress={onPress}
      disabled={isDisabled}
      activeOpacity={0.8}
      className={`
        ${isDisabled ? variantStyle.disabled : variantStyle.bg}
        ${sizeStyle.container}
        ${fullWidth ? 'w-full' : ''}
        rounded-xl items-center justify-center
      `}
      style={style}
    >
      {loading ? (
        <ActivityIndicator color="#FFFFFF" size="small" />
      ) : (
        <Text className={`${variantStyle.text} ${sizeStyle.text} font-semibold`}>
          {title}
        </Text>
      )}
    </TouchableOpacity>
  );
};
