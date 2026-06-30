// ============================================================
// src/components/LoadingIndicator.js
// Composant réutilisable pour afficher un indicateur de chargement.
//
// Utilisé pendant les appels API et les opérations asynchrones.
// ============================================================

import React from 'react';
import { View, ActivityIndicator, Text, StyleSheet } from 'react-native';
import { useTheme } from '../contexts/ThemeContext';

/**
 * Props :
 * - message (string) : texte affiché sous le spinner (optionnel)
 * - fullScreen (bool) : occupe tout l'écran si true (défaut: true)
 * - size (string) : 'small' ou 'large' (défaut: 'large')
 */
const LoadingIndicator = ({ message = 'Chargement...', fullScreen = true, size = 'large' }) => {
  const { theme } = useTheme();
  const styles = createStyles(theme);

  return (
    <View style={[styles.container, fullScreen && styles.fullScreen]}>
      <ActivityIndicator size={size} color={theme.colors.primary} />
      {message ? <Text style={styles.message}>{message}</Text> : null}
    </View>
  );
};

const createStyles = (theme) =>
  StyleSheet.create({
    container: {
      justifyContent: 'center',
      alignItems: 'center',
      padding: 20,
    },
    fullScreen: {
      flex: 1,
      backgroundColor: theme.colors.background,
    },
    message: {
      marginTop: 12,
      fontSize: 15,
      color: theme.colors.textSecondary,
      textAlign: 'center',
    },
  });

export default LoadingIndicator;
