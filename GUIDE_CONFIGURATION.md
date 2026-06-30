# Guide de Configuration — Weather Secure App

## Tâche 1 : Configuration Manuelle Étape par Étape

---

## Étape 0 : Créer votre fichier de configuration local

Le fichier `src/config/constants.js` contient les clés API et n'est **pas versionné** (il est listé dans `.gitignore`). Avant toute chose, créez-le à partir du modèle fourni :

```bash
# Depuis le dossier WeatherSecureApp/
cp src/config/constants.example.js src/config/constants.js
```

Vous allez maintenant compléter ce fichier avec vos propres clés Firebase et OpenWeather (étapes 1 et 2 ci-dessous).

---

## Étape 1 : Configurer Firebase

### 1.1 Créer un projet Firebase

1. Rendez-vous sur [https://console.firebase.google.com](https://console.firebase.google.com)
2. Cliquez sur **"Ajouter un projet"**
3. Donnez un nom : `WeatherSecureApp`
4. Désactivez Google Analytics (optionnel pour ce projet) puis cliquez sur **"Créer le projet"**

### 1.2 Activer l'authentification Email/Mot de passe

1. Dans le menu gauche, cliquez sur **"Build" → "Authentication"**
2. Cliquez sur **"Commencer"**
3. Dans l'onglet **"Sign-in method"**, cliquez sur **"Email/Password"**
4. Activez la première option (Email/Password) puis cliquez sur **"Enregistrer"**

### 1.3 Créer une application Web (pour Expo)

> Expo utilise le SDK Web de Firebase, même sur mobile.

1. Dans la page d'accueil du projet, cliquez sur l'icône **`</>`** (Web)
2. Donnez un surnom à l'app : `WeatherSecureApp-Web`
3. **Ne pas** cocher "Firebase Hosting"
4. Cliquez sur **"Enregistrer l'application"**
5. Copiez l'objet `firebaseConfig` affiché :

```javascript
const firebaseConfig = {
  apiKey: "VOTRE_API_KEY",
  authDomain: "VOTRE_AUTH_DOMAIN",
  projectId: "VOTRE_PROJECT_ID",
  storageBucket: "VOTRE_STORAGE_BUCKET",
  messagingSenderId: "VOTRE_MESSAGING_SENDER_ID",
  appId: "VOTRE_APP_ID"
};
```

6. Reportez ces valeurs dans `FIREBASE_CONFIG`, dans votre fichier local `src/config/constants.js` (créé à l'étape 0).

---

## Étape 2 : Créer une clé API OpenWeather

1. Allez sur [https://openweathermap.org](https://openweathermap.org)
2. Cliquez sur **"Sign Up"** et créez un compte gratuit
3. Vérifiez votre email puis connectez-vous
4. Allez dans **"My Account" → "API keys"**
5. Une clé `Default` est déjà générée. Copiez-la.
6. ⚠️ **La clé peut prendre jusqu'à 2h pour être activée** après la création du compte
7. Reportez cette clé dans `OPENWEATHER_API_KEY`, dans votre fichier local `src/config/constants.js` :

```javascript
export const OPENWEATHER_API_KEY = 'VOTRE_CLE_API_ICI';
```

---

## Étape 3 : Initialiser le projet Expo et installer les dépendances

### 3.1 Prérequis

Assurez-vous d'avoir installé :
- [Node.js](https://nodejs.org) (version 18 ou supérieure)
- [Git](https://git-scm.com)

```bash
node --version   # doit afficher v18.x ou supérieur
npm --version    # doit afficher 9.x ou supérieur
```

### 3.2 Récupérer le projet et installer les dépendances

```bash
git clone <url-du-depot>
cd WeatherSecureApp
npm install
```

Toutes les dépendances (`expo-sqlite`, `expo-location`, `firebase`, `joi`, `@react-navigation/*`, etc.) sont déjà déclarées dans `package.json` ; `npm install` suffit.

### 3.3 Lancer l'application

```bash
npx expo start
```

- Scannez le QR code avec l'app **Expo Go** (Android) ou **Appareil photo** (iOS)
- Appuyez sur `a` pour lancer sur un émulateur Android
- Appuyez sur `i` pour lancer sur un simulateur iOS (Mac uniquement)

---

## Récapitulatif des fichiers à modifier avant de lancer

| Fichier | Variable à modifier | Valeur à renseigner |
|---------|--------------------|--------------------|
| `src/config/constants.js` (à créer depuis `constants.example.js`) | `OPENWEATHER_API_KEY` | Votre clé OpenWeather |
| `src/config/constants.js` (à créer depuis `constants.example.js`) | `FIREBASE_CONFIG` | Objet config Firebase |

---

## Structure du Projet

```
WeatherSecureApp/
├── App.js                                   # Point d'entrée de l'application
├── app.json                                 # Configuration Expo
├── package.json                             # Dépendances npm
├── metro.config.js                          # Configuration du bundler Metro
├── babel.config.js                          # Configuration Babel
├── .gitignore
├── README.md
├── GUIDE_CONFIGURATION.md                   # Ce fichier
└── src/
    ├── config/
    │   ├── constants.example.js             # Modèle de configuration (versionné)
    │   ├── constants.js                     # Clés API réelles (NON versionné)
    │   └── firebase.js                      # Initialisation Firebase
    ├── contexts/
    │   ├── AuthContext.js                   # Contexte d'authentification global
    │   └── ThemeContext.js                  # Contexte du mode sombre/clair
    ├── database/
    │   └── database.js                      # Initialisation et requêtes SQLite
    ├── navigation/
    │   └── AppNavigator.js                  # Configuration de la navigation
    ├── validation/
    │   └── schemas.js                       # Schémas de validation Joi
    ├── services/
    │   └── weatherService.js                # Appels à l'API OpenWeather
    ├── components/
    │   ├── LoadingIndicator.js              # Composant de chargement réutilisable
    │   └── WeatherCard.js                   # Carte météo réutilisable
    └── screens/
        ├── Auth/
        │   ├── LoginScreen/index.js         # Écran de connexion
        │   ├── RegisterScreen/index.js      # Écran d'inscription
        │   └── ForgotPasswordScreen/index.js  # Réinitialisation mot de passe
        ├── DashboardScreen/index.js         # Tableau de bord principal
        ├── SearchScreen/index.js            # Recherche de ville
        ├── WeatherDetailScreen/index.js     # Détails météo d'une ville
        └── ProfileScreen/index.js           # Profil utilisateur
```
