import React from 'react';
import { View, Text } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

interface EmptyStateProps {
  icon?: keyof typeof Ionicons.glyphMap;
  title: string;
  message: string;
}

export const EmptyState: React.FC<EmptyStateProps> = ({
  icon = 'document-text-outline',
  title,
  message
}) => {
  return (
    <View className="flex-1 justify-center items-center px-8">
      <View className="w-20 h-20 bg-gray-100 rounded-2xl items-center justify-center mb-4">
        <Ionicons name={icon} size={36} color="#9CA3AF" />
      </View>
      <Text className="text-xl font-semibold text-gray-900 mb-2 text-center">
        {title}
      </Text>
      <Text className="text-base text-gray-500 text-center leading-6">
        {message}
      </Text>
    </View>
  );
};
