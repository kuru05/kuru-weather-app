// metro.config.js
// Configuration du bundler Metro pour résoudre les dépendances Firebase
// Firebase v9+ utilise des modules ES qui nécessitent cette configuration

const { getDefaultConfig } = require('expo/metro-config');

const config = getDefaultConfig(__dirname);

// Résolution des modules pour Firebase et ses dépendances
config.resolver.sourceExts = [...config.resolver.sourceExts, 'cjs'];

// Désactive les exports de package stricts pour permettre à Firebase de fonctionner
config.resolver.unstable_enablePackageExports = false;

module.exports = config;
