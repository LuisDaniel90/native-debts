import "./global.css";
import React, { useEffect } from 'react';
import { StatusBar, View, StyleSheet } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { AppProvider } from './src/context/AppContext';
import {
  HomeScreen,
  AddPersonScreen,
  PersonDetailScreen,
  AddDebtScreen,
  DebtDetailScreen,
  CalendarScreen,
  StatsScreen,
  ArchivedScreen,
} from './src/screens';
import { colors, borderRadius } from './src/theme';
import { requestPermissions } from './src/services/notifications';

// Types
export type HomeStackParamList = {
  HomeMain: undefined;
  AddPerson: undefined;
  PersonDetail: { personId: string };
  AddDebt: { personId: string };
  DebtDetail: { debtId: string };
};

export type CalendarStackParamList = {
  CalendarMain: undefined;
  DebtDetail: { debtId: string };
};

export type ArchivedStackParamList = {
  ArchivedMain: undefined;
  PersonDetail: { personId: string };
  DebtDetail: { debtId: string };
};

export type RootTabParamList = {
  HomeTab: undefined;
  CalendarTab: undefined;
  ArchivedTab: undefined;
  StatsTab: undefined;
};

const HomeStack = createNativeStackNavigator<HomeStackParamList>();
const CalendarStack = createNativeStackNavigator<CalendarStackParamList>();
const ArchivedStack = createNativeStackNavigator<ArchivedStackParamList>();
const Tab = createBottomTabNavigator<RootTabParamList>();

// Home Stack Navigator
const HomeStackScreen = () => (
  <HomeStack.Navigator
    screenOptions={{
      headerShown: false,
      contentStyle: { backgroundColor: colors.background },
      animation: 'slide_from_right',
    }}
  >
    <HomeStack.Screen name="HomeMain" component={HomeScreen} />
    <HomeStack.Screen
      name="AddPerson"
      component={AddPersonScreen}
      options={{ animation: 'slide_from_bottom' }}
    />
    <HomeStack.Screen name="PersonDetail" component={PersonDetailScreen} />
    <HomeStack.Screen
      name="AddDebt"
      component={AddDebtScreen}
      options={{ animation: 'slide_from_bottom' }}
    />
    <HomeStack.Screen name="DebtDetail" component={DebtDetailScreen} />
  </HomeStack.Navigator>
);

// Calendar Stack Navigator
const CalendarStackScreen = () => (
  <CalendarStack.Navigator
    screenOptions={{
      headerShown: false,
      contentStyle: { backgroundColor: colors.background },
      animation: 'slide_from_right',
    }}
  >
    <CalendarStack.Screen name="CalendarMain" component={CalendarScreen} />
    <CalendarStack.Screen name="DebtDetail" component={DebtDetailScreen} />
  </CalendarStack.Navigator>
);

// Archived Stack Navigator
const ArchivedStackScreen = () => (
  <ArchivedStack.Navigator
    screenOptions={{
      headerShown: false,
      contentStyle: { backgroundColor: colors.background },
      animation: 'slide_from_right',
    }}
  >
    <ArchivedStack.Screen name="ArchivedMain" component={ArchivedScreen} />
    <ArchivedStack.Screen name="PersonDetail" component={PersonDetailScreen} />
    <ArchivedStack.Screen name="DebtDetail" component={DebtDetailScreen} />
  </ArchivedStack.Navigator>
);

// Custom Tab Bar Icon
const TabIcon = ({
  focused,
  iconName,
}: {
  focused: boolean;
  iconName: keyof typeof Ionicons.glyphMap;
}) => {
  if (focused) {
    return (
      <LinearGradient
        colors={colors.gradientPrimary}
        style={styles.activeTabIcon}
      >
        <Ionicons name={iconName} size={22} color={colors.white} />
      </LinearGradient>
    );
  }
  return <Ionicons name={iconName} size={24} color={colors.textMuted} />;
};

export default function App() {
  useEffect(() => {
    // Solicitar permisos de notificacion al iniciar
    requestPermissions();
  }, []);

  return (
    <AppProvider>
      <NavigationContainer>
        <StatusBar barStyle="dark-content" backgroundColor={colors.background} />
        <Tab.Navigator
          screenOptions={{
            headerShown: false,
            tabBarStyle: styles.tabBar,
            tabBarActiveTintColor: colors.primary,
            tabBarInactiveTintColor: colors.textMuted,
            tabBarLabelStyle: styles.tabLabel,
          }}
        >
          <Tab.Screen
            name="HomeTab"
            component={HomeStackScreen}
            options={{
              tabBarLabel: 'Inicio',
              tabBarIcon: ({ focused }) => (
                <TabIcon focused={focused} iconName={focused ? 'home' : 'home-outline'} />
              ),
            }}
          />
          <Tab.Screen
            name="CalendarTab"
            component={CalendarStackScreen}
            options={{
              tabBarLabel: 'Vencimientos',
              tabBarIcon: ({ focused }) => (
                <TabIcon focused={focused} iconName={focused ? 'calendar' : 'calendar-outline'} />
              ),
            }}
          />
          <Tab.Screen
            name="ArchivedTab"
            component={ArchivedStackScreen}
            options={{
              tabBarLabel: 'Archivo',
              tabBarIcon: ({ focused }) => (
                <TabIcon focused={focused} iconName={focused ? 'archive' : 'archive-outline'} />
              ),
            }}
          />
          <Tab.Screen
            name="StatsTab"
            component={StatsScreen}
            options={{
              tabBarLabel: 'Estadisticas',
              tabBarIcon: ({ focused }) => (
                <TabIcon focused={focused} iconName={focused ? 'stats-chart' : 'stats-chart-outline'} />
              ),
            }}
          />
        </Tab.Navigator>
      </NavigationContainer>
    </AppProvider>
  );
}

const styles = StyleSheet.create({
  tabBar: {
    backgroundColor: colors.surface,
    borderTopWidth: 0,
    elevation: 20,
    shadowColor: colors.shadow,
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 1,
    shadowRadius: 12,
    height: 65,
    paddingBottom: 8,
    paddingTop: 8,
  },
  tabLabel: {
    fontSize: 11,
    fontWeight: '500',
  },
  activeTabIcon: {
    width: 44,
    height: 32,
    borderRadius: borderRadius.md,
    justifyContent: 'center',
    alignItems: 'center',
  },
});
