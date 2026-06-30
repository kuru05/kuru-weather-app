// ============================================================
// src/config/firebase.js
// Initialisation de Firebase pour l'application
//
// Firebase v10 utilise une API "modulaire" (tree-shakable).
// On importe uniquement ce dont on a besoin pour optimiser la taille.
// ============================================================

import { initializeApp } from 'firebase/app';
import { initializeAuth, getReactNativePersistence } from 'firebase/auth';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { FIREBASE_CONFIG } from './constants';

// Initialise l'application Firebase avec notre configuration
const app = initializeApp(FIREBASE_CONFIG);

// Initialise le module d'authentification avec la persistance AsyncStorage.
// Cela signifie que l'utilisateur restera connecté même après avoir fermé l'app.
export const auth = initializeAuth(app, {
  persistence: getReactNativePersistence(AsyncStorage),
});

export default app;
