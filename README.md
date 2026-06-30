# ⛅ Weather Secure App

Application mobile React Native (Expo) permettant de consulter la météo via l'API **OpenWeather**, avec authentification sécurisée **Firebase**, stockage local **SQLite** et validation des formulaires avec **Joi**.

> Projet Bachelor — Matière : React Native — Auteur du sujet : Malik HARRIZ (H3 Hitema)

## Sommaire

- [Fonctionnalités](#fonctionnalités)
- [Stack technique](#stack-technique)
- [Installation](#installation)
- [Configuration (Firebase et OpenWeather)](#configuration-firebase-et-openweather)
- [Lancer l'application](#lancer-lapplication)
- [Structure du projet](#structure-du-projet)
- [Sécurité des formulaires avec Joi](#sécurité-des-formulaires-avec-joi)
- [Gestion des données (Firebase et SQLite)](#gestion-des-données-firebase-et-sqlite)

## Fonctionnalités

- **Authentification Firebase** : inscription, connexion, déconnexion, réinitialisation du mot de passe
- **Météo OpenWeather** : recherche par ville, météo actuelle, détails complets (température, humidité, vent, conditions, pression, visibilité, lever/coucher du soleil)
- **Stockage local SQLite** : historique des recherches (20 dernières), villes favorites
- **Validation Joi** sur tous les formulaires (email, mot de passe, confirmation)
- **Navigation protégée** (React Navigation) : 7 écrans répartis dans un Auth Stack et un Main Tab Navigator
- **Bonus** : géolocalisation automatique (météo de la position actuelle), mode sombre

## Stack technique

| Domaine | Techno |
|---|---|
| Framework | React Native + Expo SDK 54 |
| Navigation | React Navigation v6 (native-stack + bottom-tabs) |
| Authentification | Firebase v12 (API modulaire) + persistance AsyncStorage |
| API météo | OpenWeather API (Current Weather Data v2.5), via `fetch` |
| Base locale | expo-sqlite v16 (API asynchrone) |
| Validation | Joi v17 |
| Géolocalisation | expo-location |
| Thème | Context API custom |

## Installation

Prérequis : [Node.js](https://nodejs.org) ≥ 18, npm ≥ 9, [Git](https://git-scm.com).

```bash
git clone <url-du-depot>
cd WeatherSecureApp
npm install
```

## Configuration (Firebase et OpenWeather)

Les clés API ne sont **pas versionnées** (`src/config/constants.js` est ignoré par Git, voir `.gitignore`). Avant de lancer l'application :

```bash
cp src/config/constants.example.js src/config/constants.js
```

Puis complétez `src/config/constants.js` avec :
- votre configuration **Firebase** (`FIREBASE_CONFIG`) — projet Firebase avec l'authentification Email/Mot de passe activée
- votre clé **OpenWeather** (`OPENWEATHER_API_KEY`)

Le détail pas-à-pas (création du projet Firebase, activation de l'auth, génération de la clé OpenWeather) est dans **[GUIDE_CONFIGURATION.md](./GUIDE_CONFIGURATION.md)**.

## Lancer l'application

```bash
npx expo start
```

Scannez le QR code avec **Expo Go** (Android) ou l'app **Appareil photo** (iOS), ou appuyez sur `a` / `i` pour un émulateur/simulateur.

## Structure du projet

Chaque écran possède son propre dossier contenant un `index.js` :

```
src/
├── config/          # constants.js (clés API, non versionné) + firebase.js
├── contexts/        # AuthContext (session Firebase), ThemeContext (clair/sombre)
├── database/        # database.js — SQLite (historique, favoris)
├── validation/       # schemas.js — schémas Joi
├── services/        # weatherService.js — appels OpenWeather (fetch)
├── components/       # LoadingIndicator, WeatherCard
├── navigation/       # AppNavigator.js — Stack racine + Tabs
└── screens/
    ├── Auth/LoginScreen, RegisterScreen, ForgotPasswordScreen
    ├── DashboardScreen
    ├── SearchScreen
    ├── WeatherDetailScreen
    └── ProfileScreen
```

## Sécurité des formulaires avec Joi

La validation est centralisée dans `src/validation/schemas.js` et appliquée **avant** tout appel réseau (Firebase), via la fonction utilitaire `validate(schema, data)`.

- **`loginSchema`** : email au format valide, mot de passe ≥ 6 caractères (minimum imposé par Firebase Auth).
- **`registerSchema`** : email valide, mot de passe ≥ 8 caractères avec au moins une majuscule, un chiffre et un caractère spécial, plus un champ `confirmPassword` validé via `Joi.ref('password')` pour garantir la concordance des deux saisies.
- **`forgotPasswordSchema`** : email valide uniquement.

Fonctionnement de `validate()` :
- `abortEarly: false` : toutes les erreurs sont collectées en une passe (pas seulement la première), pour afficher chaque champ en erreur simultanément.
- Les erreurs Joi sont transformées en un objet `{ champ: message }` directement exploitable par les écrans pour afficher un message sous chaque champ invalide, en français.
- Si la validation échoue, **la soumission est bloquée** : aucun appel à Firebase n'est effectué, ce qui évite les requêtes réseau inutiles et protège contre les données incohérentes ou incomplètes.

Les erreurs renvoyées par Firebase lui-même (email déjà utilisé, identifiants invalides, trop de tentatives, etc.) sont interceptées séparément (`getFirebaseError`) et traduites en messages utilisateur explicites en français.

## Gestion des données (Firebase et SQLite)

**Firebase Authentication** gère uniquement l'identité de l'utilisateur (email/mot de passe, session) :
- `AuthContext` écoute en temps réel l'état de connexion via `onAuthStateChanged` et expose `user`/`loading` à toute l'application.
- La session est persistée localement avec `getReactNativePersistence(AsyncStorage)` : l'utilisateur reste connecté après fermeture de l'app.
- La navigation est protégée au niveau du `AppNavigator` : `user === null` → écrans d'authentification, sinon → application principale. Aucune route protégée n'est accessible sans session active.

**SQLite (`expo-sqlite`, API asynchrone)** stocke les données propres à l'usage de l'application, indépendamment du compte Firebase :
- Table `search_history` : historique des recherches météo (ville, pays, température, condition, horodatage), limité aux 20 entrées les plus récentes pour éviter une croissance illimitée de la base.
- Table `favorites` : villes sauvegardées en favori (contrainte `UNIQUE` sur le nom de ville pour éviter les doublons).
- La base est initialisée une seule fois au démarrage (`initDatabase()` dans `App.js`, avant le rendu de l'interface) et les écrans rechargent leurs données à chaque passage au premier plan via `useFocusEffect`, pour rester synchronisés sans recharger toute l'application.

Cette séparation des responsabilités — Firebase pour l'identité/session, SQLite pour les données locales de l'application — limite la surface d'attaque : aucune donnée météo ou favori n'est exposée côté serveur, et aucune information de session n'est stockée en clair dans la base locale.
