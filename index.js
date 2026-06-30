// Ce fichier remplace node_modules/expo/AppEntry.js comme point d'entrée.
// Il doit utiliser require() (pas import) pour garantir que les polyfills
// s'exécutent AVANT le chargement de Firebase et de l'app.

// Polyfill DOMException : requis par Firebase sur Hermes (React Native)
// Hermes n'expose pas DOMException globalement, contrairement aux navigateurs.
if (typeof global.DOMException === 'undefined') {
  global.DOMException = class DOMException extends Error {
    constructor(message, name = 'Error') {
      super(message);
      this.name = name;
    }
  };
}

// Charge le point d'entrée Expo (registerRootComponent avec App.js)
require('expo/AppEntry');
