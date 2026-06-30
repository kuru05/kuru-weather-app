// ============================================================
// src/navigation/AppNavigator.js
// Configuration centrale de toute la navigation.
//
// Architecture de navigation :
//
//  AppNavigator (Stack racine)
//  ├── [Si non connecté] AuthStack
//  │   ├── Login
//  │   ├── Register
//  │   └── ForgotPassword
//  │
//  └── [Si connecté] MainTabs (Bottom Tab Navigator)
//      ├── Dashboard (Tab)
//      ├── Search (Stack)
//      │   ├── SearchMain
//      │   └── WeatherDetail (écran modal)
//      └── Profile (Tab)
//
// La protection des routes fonctionne via le contexte Auth :
//  - Si user === null → AuthStack
//  - Si user !== null → MainTabs
// ============================================================

import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Text } from 'react-native';

// Contextes
import { useAuth } from '../contexts/AuthContext';
import { useTheme } from '../contexts/ThemeContext';

// Écrans d'authentification
import LoginScreen from '../screens/Auth/LoginScreen';
import RegisterScreen from '../screens/Auth/RegisterScreen';
import ForgotPasswordScreen from '../screens/Auth/ForgotPasswordScreen';

// Écrans principaux
import DashboardScreen from '../screens/DashboardScreen';
import SearchScreen from '../screens/SearchScreen';
import WeatherDetailScreen from '../screens/WeatherDetailScreen';
import ProfileScreen from '../screens/ProfileScreen';

// Composant de chargement (pendant la vérification Firebase)
import LoadingIndicator from '../components/LoadingIndicator';

// Création des navigateurs
const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();
const SearchStack = createNativeStackNavigator();

// ============================================================
// Stack de recherche (SearchMain + WeatherDetail)
// ============================================================
const SearchStackNavigator = () => {
  const { theme } = useTheme();

  return (
    <SearchStack.Navigator
      screenOptions={{
        headerStyle: { backgroundColor: theme.colors.card },
        headerTintColor: theme.colors.primary,
        headerTitleStyle: { color: theme.colors.text, fontWeight: 'bold' },
      }}
    >
      <SearchStack.Screen
        name="SearchMain"
        component={SearchScreen}
        options={{ title: 'Rechercher une ville' }}
      />
      <SearchStack.Screen
        name="WeatherDetail"
        component={WeatherDetailScreen}
        options={{ title: 'Détails météo' }}
      />
    </SearchStack.Navigator>
  );
};

// ============================================================
// Bottom Tab Navigator (Dashboard, Recherche, Profil)
// ============================================================
const MainTabs = () => {
  const { theme } = useTheme();

  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        // Icônes des onglets
        tabBarIcon: ({ focused, color, size }) => {
          const icons = {
            Dashboard: focused ? '🏠' : '🏡',
            Search:    focused ? '🔍' : '🔎',
            Profile:   focused ? '👤' : '🧑',
          };
          return <Text style={{ fontSize: size - 4 }}>{icons[route.name]}</Text>;
        },

        // Styles de la barre d'onglets
        tabBarActiveTintColor: theme.colors.tabBarActive,
        tabBarInactiveTintColor: theme.colors.tabBarInactive,
        tabBarStyle: {
          backgroundColor: theme.colors.tabBar,
          borderTopColor: theme.colors.tabBarBorder,
          borderTopWidth: 1,
          paddingBottom: 6,
          paddingTop: 6,
          height: 60,
        },
        tabBarLabelStyle: {
          fontSize: 11,
          fontWeight: '600',
        },

        // Style des headers
        headerStyle: { backgroundColor: theme.colors.card },
        headerTitleStyle: { color: theme.colors.text, fontWeight: 'bold' },
        headerTintColor: theme.colors.primary,
      })}
    >
      <Tab.Screen
        name="Dashboard"
        component={DashboardScreen}
        options={{
          title: 'Accueil',
          headerTitle: '⛅ Weather Secure',
        }}
      />
      <Tab.Screen
        name="Search"
        component={SearchStackNavigator}
        options={{
          title: 'Recherche',
          headerShown: false, // Le SearchStack a son propre header
        }}
      />
      <Tab.Screen
        name="Profile"
        component={ProfileScreen}
        options={{
          title: 'Profil',
          headerTitle: 'Mon Profil',
        }}
      />
    </Tab.Navigator>
  );
};

// ============================================================
// Navigateur racine — gère la protection des routes
// ============================================================
const AppNavigator = () => {
  const { user, loading } = useAuth();
  const { theme } = useTheme();

  // Pendant que Firebase vérifie l'état de connexion initial
  if (loading) {
    return <LoadingIndicator message="Initialisation de l'application..." fullScreen />;
  }

  return (
    <NavigationContainer
      // Thème de navigation synchronisé avec le thème de l'app
      theme={{
        dark: theme.dark,
        colors: {
          primary: theme.colors.primary,
          background: theme.colors.background,
          card: theme.colors.card,
          text: theme.colors.text,
          border: theme.colors.border,
          notification: theme.colors.accent,
        },
      }}
    >
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        {user ? (
          // ✅ Utilisateur connecté → accès au Dashboard et aux autres écrans
          <Stack.Screen name="Main" component={MainTabs} />
        ) : (
          // ❌ Non connecté → uniquement les écrans d'authentification
          <Stack.Group>
            <Stack.Screen name="Login" component={LoginScreen} />
            <Stack.Screen name="Register" component={RegisterScreen} />
            <Stack.Screen
              name="ForgotPassword"
              component={ForgotPasswordScreen}
              options={{ presentation: 'modal' }}
            />
          </Stack.Group>
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
};

export default AppNavigator;
