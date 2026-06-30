// ============================================================
// App.js — Point d'entrée de l'application Weather Secure App
//
// Rôle de ce fichier :
//  1. Initialise la base de données SQLite au démarrage
//  2. Enveloppe l'application dans les Providers (contextes globaux)
//  3. Lance la navigation principale
//
// Architecture des Providers (de l'extérieur vers l'intérieur) :
//  ThemeProvider → AuthProvider → AppNavigator
//
// Cette hiérarchie permet à AuthContext d'accéder au thème si besoin,
// et à tous les écrans d'accéder aux deux contextes.
// ============================================================

import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { GestureHandlerRootView } from 'react-native-gesture-handler';

// Contextes globaux
import { ThemeProvider, useTheme } from './src/contexts/ThemeContext';
import { AuthProvider } from './src/contexts/AuthContext';

// Navigation principale
import AppNavigator from './src/navigation/AppNavigator';

// Base de données SQLite
import { initDatabase } from './src/database/database';

// ============================================================
// Composant interne : wrapper avec accès au thème pour la StatusBar
// ============================================================
const AppContent = () => {
  const { theme, isDark } = useTheme();

  return (
    <>
      {/* StatusBar adaptée au thème (claire en mode sombre, sombre en mode clair) */}
      <StatusBar style={isDark ? 'light' : 'dark'} />
      <AppNavigator />
    </>
  );
};

// ============================================================
// Composant racine : App
// ============================================================
export default function App() {
  const [dbReady, setDbReady] = useState(false);
  const [dbError, setDbError] = useState(null);

  // Initialise SQLite avant de rendre l'UI
  useEffect(() => {
    const setupDatabase = async () => {
      try {
        await initDatabase();
        setDbReady(true);
      } catch (error) {
        console.error('Erreur initialisation SQLite:', error);
        setDbError(error.message);
      }
    };

    setupDatabase();
  }, []);

  // Affichage d'erreur si SQLite ne peut pas s'initialiser
  if (dbError) {
    return (
      <View style={styles.errorContainer}>
        <Text style={styles.errorIcon}>⚠️</Text>
        <Text style={styles.errorTitle}>Erreur de base de données</Text>
        <Text style={styles.errorMessage}>{dbError}</Text>
      </View>
    );
  }

  // Attente de l'initialisation SQLite (très rapide)
  if (!dbReady) {
    return (
      <View style={styles.loadingContainer}>
        <Text style={styles.loadingIcon}>⛅</Text>
        <Text style={styles.loadingText}>Démarrage...</Text>
      </View>
    );
  }

  return (
    // GestureHandlerRootView requis par react-native-gesture-handler (dépendance de React Navigation)
    <GestureHandlerRootView style={styles.root}>
      {/* ThemeProvider : gestion du mode sombre/clair */}
      <ThemeProvider>
        {/* AuthProvider : gestion de l'état de connexion Firebase */}
        <AuthProvider>
          <AppContent />
        </AuthProvider>
      </ThemeProvider>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#1A237E',
  },
  loadingIcon: {
    fontSize: 64,
    marginBottom: 16,
  },
  loadingText: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '600',
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#FEF2F2',
    padding: 32,
  },
  errorIcon: {
    fontSize: 48,
    marginBottom: 16,
  },
  errorTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#DC2626',
    marginBottom: 8,
  },
  errorMessage: {
    fontSize: 14,
    color: '#9B1C1C',
    textAlign: 'center',
    lineHeight: 20,
  },
});
