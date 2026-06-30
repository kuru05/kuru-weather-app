// ============================================================
// src/config/constants.example.js
// Modèle de configuration — à copier en "constants.js" et à
// compléter avec vos propres clés avant de lancer l'application.
//
//   cp src/config/constants.example.js src/config/constants.js
//
// "constants.js" est ignoré par Git (voir .gitignore) : il ne
// doit jamais être poussé sur GitHub avec de vraies clés.
// ============================================================

// ------------------------------------------------------------
// CONFIGURATION FIREBASE
// Récupérez ces valeurs depuis la console Firebase :
// console.firebase.google.com → Votre projet → Paramètres → Applications Web
// ------------------------------------------------------------
export const FIREBASE_CONFIG = {
  apiKey: "VOTRE_API_KEY",
  authDomain: "VOTRE_PROJET.firebaseapp.com",
  projectId: "VOTRE_PROJECT_ID",
  storageBucket: "VOTRE_PROJET.firebasestorage.app",
  messagingSenderId: "VOTRE_MESSAGING_SENDER_ID",
  appId: "VOTRE_APP_ID"
};

// ------------------------------------------------------------
// CONFIGURATION OPENWEATHER API
// Récupérez votre clé sur : openweathermap.org → My Account → API keys
// ------------------------------------------------------------
export const OPENWEATHER_API_KEY = 'VOTRE_CLE_API_OPENWEATHER';
export const OPENWEATHER_BASE_URL = 'https://api.openweathermap.org/data/2.5';

// ------------------------------------------------------------
// CONSTANTES DE L'APPLICATION
// ------------------------------------------------------------

export const DEFAULT_CITY = 'Paris';
export const TEMPERATURE_UNIT = 'metric';
export const WEATHER_LANG = 'fr';
