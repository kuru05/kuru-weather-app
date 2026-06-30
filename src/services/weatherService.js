// ============================================================
// src/services/weatherService.js
// Service de communication avec l'API OpenWeather.
//
// Toutes les fonctions utilisent Fetch (API native du navigateur/React Native)
// pour effectuer des requêtes HTTP GET vers OpenWeather.
//
// API utilisée : OpenWeather Current Weather Data v2.5 (gratuite)
// Doc : https://openweathermap.org/current
// ============================================================

import {
  OPENWEATHER_API_KEY,
  OPENWEATHER_BASE_URL,
  TEMPERATURE_UNIT,
  WEATHER_LANG,
} from '../config/constants';

// ----------------------------------------------------------
// Codes d'icônes météo mappés vers des emojis
// Évite d'avoir à télécharger les icônes OpenWeather
// ----------------------------------------------------------
export const getWeatherEmoji = (iconCode) => {
  const map = {
    '01d': '☀️',  '01n': '🌙',  // Ciel dégagé
    '02d': '⛅',  '02n': '🌙',  // Quelques nuages
    '03d': '☁️',  '03n': '☁️',  // Nuages épars
    '04d': '☁️',  '04n': '☁️',  // Couvert
    '09d': '🌧️',  '09n': '🌧️',  // Averse
    '10d': '🌦️',  '10n': '🌧️',  // Pluie
    '11d': '⛈️',  '11n': '⛈️',  // Orage
    '13d': '❄️',  '13n': '❄️',  // Neige
    '50d': '🌫️',  '50n': '🌫️',  // Brouillard
  };
  return map[iconCode] || '🌡️';
};

// ----------------------------------------------------------
// Traduction des codes d'erreur Firebase en messages lisibles
// ----------------------------------------------------------
const handleApiError = (status, city) => {
  if (status === 401) {
    throw new Error('Clé API invalide. Vérifiez votre clé OpenWeather dans constants.js.');
  }
  if (status === 404) {
    throw new Error(`La ville "${city}" est introuvable. Vérifiez l'orthographe.`);
  }
  if (status === 429) {
    throw new Error('Limite de requêtes atteinte. Veuillez attendre quelques minutes.');
  }
  throw new Error(`Erreur serveur (code ${status}). Veuillez réessayer.`);
};

// ============================================================
// Récupère la météo actuelle d'une ville par son NOM
// ============================================================
export const getWeatherByCity = async (cityName) => {
  // Construction de l'URL avec les paramètres de requête
  const url = `${OPENWEATHER_BASE_URL}/weather?q=${encodeURIComponent(cityName)}&appid=${OPENWEATHER_API_KEY}&units=${TEMPERATURE_UNIT}&lang=${WEATHER_LANG}`;

  try {
    // Appel API avec Fetch
    const response = await fetch(url);

    // Si la réponse n'est pas OK (code HTTP != 2xx), on lève une erreur
    if (!response.ok) {
      handleApiError(response.status, cityName);
    }

    // Conversion de la réponse JSON en objet JavaScript
    const data = await response.json();

    // On retourne uniquement les données utiles pour l'application
    return formatWeatherData(data);
  } catch (error) {
    // Si c'est une erreur réseau (pas de connexion), le message sera différent
    if (error.message === 'Network request failed') {
      throw new Error('Pas de connexion internet. Vérifiez votre réseau.');
    }
    // Sinon on relance l'erreur telle quelle
    throw error;
  }
};

// ============================================================
// Récupère la météo actuelle par COORDONNÉES GPS
// (utilisé pour la géolocalisation du Dashboard)
// ============================================================
export const getWeatherByCoords = async (latitude, longitude) => {
  const url = `${OPENWEATHER_BASE_URL}/weather?lat=${latitude}&lon=${longitude}&appid=${OPENWEATHER_API_KEY}&units=${TEMPERATURE_UNIT}&lang=${WEATHER_LANG}`;

  try {
    const response = await fetch(url);

    if (!response.ok) {
      handleApiError(response.status, 'position actuelle');
    }

    const data = await response.json();
    return formatWeatherData(data);
  } catch (error) {
    if (error.message === 'Network request failed') {
      throw new Error('Pas de connexion internet. Vérifiez votre réseau.');
    }
    throw error;
  }
};

// ============================================================
// Formate les données brutes de l'API en objet structuré
// Cela isole la structure de l'API OpenWeather du reste du code.
// Si l'API change, seule cette fonction doit être modifiée.
// ============================================================
const formatWeatherData = (data) => ({
  // Identité
  cityName: data.name,
  country: data.sys?.country || '',

  // Température
  temp: Math.round(data.main.temp),
  feelsLike: Math.round(data.main.feels_like),
  tempMin: Math.round(data.main.temp_min),
  tempMax: Math.round(data.main.temp_max),

  // Conditions
  condition: data.weather[0]?.description || '',         // ex: "ciel dégagé"
  conditionMain: data.weather[0]?.main || '',            // ex: "Clear"
  icon: data.weather[0]?.icon || '01d',
  emoji: getWeatherEmoji(data.weather[0]?.icon),

  // Détails
  humidity: data.main.humidity,           // %
  pressure: data.main.pressure,           // hPa
  windSpeed: data.wind?.speed || 0,       // m/s
  windDirection: data.wind?.deg || 0,     // degrés
  visibility: data.visibility
    ? Math.round(data.visibility / 1000)  // Conversion m → km
    : null,
  cloudiness: data.clouds?.all || 0,     // %

  // Lever/coucher du soleil (timestamp Unix → objet Date)
  sunrise: new Date(data.sys?.sunrise * 1000),
  sunset: new Date(data.sys?.sunset * 1000),

  // Timestamp de la mesure
  updatedAt: new Date(data.dt * 1000),

  // Coordonnées (pour usage futur)
  coords: {
    lat: data.coord?.lat,
    lon: data.coord?.lon,
  },
});
