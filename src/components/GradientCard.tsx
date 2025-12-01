import React, { ReactNode } from 'react';
import { View, StyleSheet, ViewStyle } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { colors, borderRadius, spacing, shadows } from '../theme';

type GradientType = 'primary' | 'success' | 'danger' | 'warning' | 'dark' | 'purple' | 'ocean';

interface GradientCardProps {
  children: ReactNode;
  gradient?: GradientType;
  style?: ViewStyle;
  headerContent?: ReactNode;
}

const gradientMap: Record<GradientType, readonly [string, string]> = {
  primary: colors.gradientPrimary,
  success: colors.gradientSuccess,
  danger: colors.gradientDanger,
  warning: colors.gradientWarning,
  dark: colors.gradientDark,
  purple: colors.gradientPurple,
  ocean: colors.gradientOcean,
};

export const GradientCard: React.FC<GradientCardProps> = ({
  children,
  gradient = 'primary',
  style,
  headerContent,
}) => {
  const gradientColors = gradientMap[gradient];

  return (
    <View style={[styles.container, shadows.medium, style]}>
      {headerContent && (
        <LinearGradient
          colors={gradientColors}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          style={styles.header}
        >
          {headerContent}
        </LinearGradient>
      )}
      <View style={[styles.content, !headerContent && styles.contentOnly]}>
        {children}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: colors.surface,
    borderRadius: borderRadius.lg,
    overflow: 'hidden',
  },
  header: {
    padding: spacing.md,
  },
  content: {
    padding: spacing.md,
  },
  contentOnly: {
    paddingTop: spacing.md,
  },
});
