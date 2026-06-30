// ============================================================
// src/contexts/ThemeContext.js
// Contexte React pour gérer le mode Sombre / Clair dans toute l'app.
//
// Pattern "Context + Provider" : on crée un contexte global accessible
// depuis n'importe quel composant via le hook useTheme().
// ============================================================

import React, { createContext, useState, useContext } from 'react';

// --- Définition des palettes de couleurs ---

const lightTheme = {
  dark: false,
  colors: {
    // Fonds
    background: '#F0F4FF',
    card: '#FFFFFF',
    cardSecondary: '#E8EDF8',

    // Textes
    text: '#1A1A2E',
    textSecondary: '#5A6070',
    textOnPrimary: '#FFFFFF',

    // Accents
    primary: '#3F51B5',         // Bleu indigo
    primaryDark: '#1A237E',
    accent: '#FF6F00',          // Orange

    // UI
    border: '#D1D9E6',
    inputBackground: '#FFFFFF',
    placeholder: '#9BA3B5',
    error: '#D32F2F',
    success: '#388E3C',
    warning: '#F57C00',

    // Navigation
    tabBar: '#FFFFFF',
    tabBarBorder: '#D1D9E6',
    tabBarActive: '#3F51B5',
    tabBarInactive: '#9BA3B5',

    // Météo
    weatherBg: '#3F51B5',
    weatherCard: '#5C6BC0',
  },
};

const darkTheme = {
  dark: true,
  colors: {
    // Fonds
    background: '#0D1117',
    card: '#161B22',
    cardSecondary: '#21262D',

    // Textes
    text: '#E6EDF3',
    textSecondary: '#8B949E',
    textOnPrimary: '#FFFFFF',

    // Accents
    primary: '#58A6FF',         // Bleu clair
    primaryDark: '#1F6FEB',
    accent: '#FFA657',          // Orange doux

    // UI
    border: '#30363D',
    inputBackground: '#21262D',
    placeholder: '#6E7681',
    error: '#F85149',
    success: '#3FB950',
    warning: '#D29922',

    // Navigation
    tabBar: '#161B22',
    tabBarBorder: '#30363D',
    tabBarActive: '#58A6FF',
    tabBarInactive: '#6E7681',

    // Météo
    weatherBg: '#1F2937',
    weatherCard: '#374151',
  },
};

// Création du contexte (valeur initiale = undefined, sera fournie par le Provider)
const ThemeContext = createContext(undefined);

// ============================================================
// ThemeProvider — à envelopper autour de toute l'application
// ============================================================
export const ThemeProvider = ({ children }) => {
  // État local : false = clair, true = sombre
  const [isDark, setIsDark] = useState(false);

  // Fonction pour basculer entre les deux modes
  const toggleTheme = () => setIsDark((prev) => !prev);

  const theme = isDark ? darkTheme : lightTheme;

  return (
    <ThemeContext.Provider value={{ theme, isDark, toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  );
};

// ============================================================
// Hook personnalisé — utilisation : const { theme } = useTheme();
// ============================================================
export const useTheme = () => {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme doit être utilisé à l\'intérieur d\'un ThemeProvider');
  }
  return context;
};
