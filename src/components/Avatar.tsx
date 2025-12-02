import React from 'react';
import { View, Text } from 'react-native';

interface AvatarProps {
  name: string;
  size?: 'small' | 'medium' | 'large';
  type?: 'person' | 'company';
}

const sizeClasses = {
  small: 'w-10 h-10',
  medium: 'w-12 h-12',
  large: 'w-16 h-16',
};

const textSizeClasses = {
  small: 'text-base',
  medium: 'text-lg',
  large: 'text-2xl',
};

export const Avatar: React.FC<AvatarProps> = ({
  name,
  size = 'medium',
  type = 'person'
}) => {
  const initial = name.charAt(0).toUpperCase();
  const bgColor = type === 'company' ? 'bg-blue-500' : 'bg-primary';

  return (
    <View className={`${sizeClasses[size]} ${bgColor} rounded-full items-center justify-center`}>
      <Text className={`${textSizeClasses[size]} text-white font-semibold`}>
        {initial}
      </Text>
    </View>
  );
};
