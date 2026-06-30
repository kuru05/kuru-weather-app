// ============================================================
// src/database/database.js
// Gestion de la base de données locale SQLite avec expo-sqlite v15.
//
// SQLite est une base de données légère stockée directement sur
// l'appareil. Elle fonctionne hors ligne et persiste entre les sessions.
//
// Deux tables sont créées :
//  - search_history : historique des recherches météo
//  - favorites      : villes sauvegardées en favoris
// ============================================================

import * as SQLite from 'expo-sqlite';

// Variable qui contiendra l'instance de la base de données
let db = null;

// ============================================================
// Initialisation — à appeler une seule fois au démarrage
// ============================================================
export const initDatabase = async () => {
  // Ouvre (ou crée si elle n'existe pas) la base de données
  db = await SQLite.openDatabaseAsync('weatherapp.db');

  // Exécute les requêtes de création de tables
  // "IF NOT EXISTS" évite d'écraser les données existantes
  await db.execAsync(`
    PRAGMA journal_mode = WAL;

    CREATE TABLE IF NOT EXISTS search_history (
      id        INTEGER PRIMARY KEY AUTOINCREMENT,
      city_name TEXT    NOT NULL,
      country   TEXT,
      temp      REAL,
      condition TEXT,
      searched_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS favorites (
      id        INTEGER PRIMARY KEY AUTOINCREMENT,
      city_name TEXT    NOT NULL UNIQUE,
      country   TEXT,
      added_at  DATETIME DEFAULT CURRENT_TIMESTAMP
    );
  `);

  console.log('Base de données SQLite initialisée avec succès.');
  return db;
};

// Getter pour accéder à l'instance db depuis d'autres fichiers
export const getDatabase = () => {
  if (!db) throw new Error('La base de données n\'est pas initialisée. Appelez initDatabase() d\'abord.');
  return db;
};

// ============================================================
// HISTORIQUE DES RECHERCHES
// ============================================================

/**
 * Ajoute une ville à l'historique de recherche.
 * Si l'historique dépasse 20 entrées, on supprime les plus anciennes.
 */
export const addToHistory = async (cityName, country, temp, condition) => {
  const database = getDatabase();

  await database.runAsync(
    `INSERT INTO search_history (city_name, country, temp, condition) VALUES (?, ?, ?, ?)`,
    [cityName, country, temp, condition]
  );

  // Garde uniquement les 20 dernières recherches (limite de stockage)
  await database.runAsync(`
    DELETE FROM search_history
    WHERE id NOT IN (
      SELECT id FROM search_history ORDER BY searched_at DESC LIMIT 20
    )
  `);
};

/**
 * Récupère tout l'historique de recherche (du plus récent au plus ancien).
 */
export const getHistory = async () => {
  const database = getDatabase();
  return await database.getAllAsync(
    `SELECT * FROM search_history ORDER BY searched_at DESC`
  );
};

/**
 * Supprime tout l'historique.
 */
export const clearHistory = async () => {
  const database = getDatabase();
  await database.runAsync(`DELETE FROM search_history`);
};

// ============================================================
// FAVORIS
// ============================================================

/**
 * Ajoute une ville aux favoris.
 * "OR IGNORE" évite une erreur si la ville est déjà en favori (contrainte UNIQUE).
 */
export const addToFavorites = async (cityName, country) => {
  const database = getDatabase();
  await database.runAsync(
    `INSERT OR IGNORE INTO favorites (city_name, country) VALUES (?, ?)`,
    [cityName, country]
  );
};

/**
 * Supprime une ville des favoris.
 */
export const removeFromFavorites = async (cityName) => {
  const database = getDatabase();
  await database.runAsync(
    `DELETE FROM favorites WHERE city_name = ?`,
    [cityName]
  );
};

/**
 * Récupère toutes les villes favorites.
 */
export const getFavorites = async () => {
  const database = getDatabase();
  return await database.getAllAsync(
    `SELECT * FROM favorites ORDER BY added_at DESC`
  );
};

/**
 * Vérifie si une ville est déjà dans les favoris.
 * Retourne true ou false.
 */
export const isFavorite = async (cityName) => {
  const database = getDatabase();
  const result = await database.getFirstAsync(
    `SELECT id FROM favorites WHERE city_name = ?`,
    [cityName]
  );
  return result !== null;
};
