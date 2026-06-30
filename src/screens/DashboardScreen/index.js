// ============================================================
// src/screens/DashboardScreen/index.js
// Tableau de bord principal de l'application.
//
// Fonctionnalités :
//  - Géolocalisation automatique au chargement (bonus)
//  - Météo de la ville par défaut si permission refusée
//  - Affichage des villes favorites (depuis SQLite)
//  - Accès rapide à la recherche
// ============================================================

import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  RefreshControl,
  Alert,
} from 'react-native';
import * as Location from 'expo-location';
import { useFocusEffect } from '@react-navigation/native';

import { useAuth } from '../../contexts/AuthContext';
import { useTheme } from '../../contexts/ThemeContext';
import { getWeatherByCity, getWeatherByCoords } from '../../services/weatherService';
import { getFavorites, addToHistory } from '../../database/database';
import WeatherCard from '../../components/WeatherCard';
import LoadingIndicator from '../../components/LoadingIndicator';
import { DEFAULT_CITY } from '../../config/constants';

const DashboardScreen = ({ navigation }) => {
  const { user } = useAuth();
  const { theme, isDark, toggleTheme } = useTheme();
  const styles = createStyles(theme);

  // --- États ---
  const [weather, setWeather] = useState(null);        // Météo principale
  const [favorites, setFavorites] = useState([]);      // Villes favorites SQLite
  const [loading, setLoading] = useState(true);        // Chargement initial
  const [refreshing, setRefreshing] = useState(false); // Pull-to-refresh
  const [locationCity, setLocationCity] = useState(null); // Ville détectée par GPS

  // ----------------------------------------------------------
  // Chargement au montage du composant (géolocalisation + météo)
  // ----------------------------------------------------------
  useEffect(() => {
    loadDashboard();
  }, []);

  // Recharge les favoris chaque fois que l'écran devient actif
  // (ex: après avoir ajouté un favori depuis SearchScreen)
  useFocusEffect(
    useCallback(() => {
      loadFavorites();
    }, [])
  );

  // ----------------------------------------------------------
  // Chargement principal : géolocalisation → météo
  // ----------------------------------------------------------
  const loadDashboard = async () => {
    setLoading(true);
    try {
      await loadWeatherWithGeolocation();
    } catch {
      // Fallback sur la ville par défaut en cas d'erreur
      await loadDefaultWeather();
    } finally {
      setLoading(false);
    }
  };

  // ----------------------------------------------------------
  // BONUS : Géolocalisation — demande de permission + météo locale
  // ----------------------------------------------------------
  const loadWeatherWithGeolocation = async () => {
    // Demande la permission de localisation
    const { status } = await Location.requestForegroundPermissionsAsync();

    if (status !== 'granted') {
      // Permission refusée → météo de la ville par défaut
      console.log('Permission de localisation refusée, utilisation de la ville par défaut.');
      await loadDefaultWeather();
      return;
    }

    // Récupère les coordonnées GPS actuelles
    const location = await Location.getCurrentPositionAsync({
      accuracy: Location.Accuracy.Balanced,
      timeInterval: 5000,
    });

    // Appel API avec les coordonnées
    const weatherData = await getWeatherByCoords(
      location.coords.latitude,
      location.coords.longitude
    );

    setWeather(weatherData);
    setLocationCity(weatherData.cityName);

    // Sauvegarde dans l'historique SQLite
    await addToHistory(
      weatherData.cityName,
      weatherData.country,
      weatherData.temp,
      weatherData.condition
    );
  };

  // ----------------------------------------------------------
  // Chargement de la ville par défaut (si pas de géoloc)
  // ----------------------------------------------------------
  const loadDefaultWeather = async () => {
    try {
      const weatherData = await getWeatherByCity(DEFAULT_CITY);
      setWeather(weatherData);
    } catch (error) {
      Alert.alert('Erreur', error.message);
    }
  };

  // ----------------------------------------------------------
  // Chargement des favoris depuis SQLite
  // ----------------------------------------------------------
  const loadFavorites = async () => {
    try {
      const favs = await getFavorites();
      setFavorites(favs);
    } catch (error) {
      console.error('Erreur chargement favoris:', error);
    }
  };

  // ----------------------------------------------------------
  // Pull-to-refresh
  // ----------------------------------------------------------
  const onRefresh = async () => {
    setRefreshing(true);
    await loadDashboard();
    await loadFavorites();
    setRefreshing(false);
  };

  // ----------------------------------------------------------
  // Navigation vers le détail météo
  // ----------------------------------------------------------
  const goToDetail = (weatherData) => {
    navigation.navigate('Search', {
      screen: 'WeatherDetail',
      params: { weatherData },
    });
  };

  // ----------------------------------------------------------
  // Affichage : Chargement initial
  // ----------------------------------------------------------
  if (loading) {
    return (
      <LoadingIndicator
        message="Récupération de votre météo locale..."
        fullScreen
      />
    );
  }

  // Prénom de l'utilisateur (partie avant @)
  const userName = user?.email?.split('@')[0] || 'là';

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      refreshControl={
        <RefreshControl
          refreshing={refreshing}
          onRefresh={onRefresh}
          tintColor={theme.colors.primary}
          colors={[theme.colors.primary]}
        />
      }
      showsVerticalScrollIndicator={false}
    >
      {/* Header : salutation + toggle thème */}
      <View style={styles.header}>
        <View>
          <Text style={styles.greeting}>Bonjour, {userName} 👋</Text>
          {locationCity && (
            <Text style={styles.locationText}>📍 Position détectée : {locationCity}</Text>
          )}
        </View>
        <TouchableOpacity onPress={toggleTheme} style={styles.themeButton}>
          <Text style={styles.themeIcon}>{isDark ? '☀️' : '🌙'}</Text>
        </TouchableOpacity>
      </View>

      {/* Carte météo principale */}
      {weather && (
        <WeatherCard
          weatherData={weather}
          onPress={() => goToDetail(weather)}
        />
      )}

      {/* Bouton de recherche rapide */}
      <TouchableOpacity
        style={styles.searchButton}
        onPress={() => navigation.navigate('Search')}
      >
        <Text style={styles.searchIcon}>🔍</Text>
        <Text style={styles.searchText}>Rechercher une ville...</Text>
      </TouchableOpacity>

      {/* Section Favoris */}
      {favorites.length > 0 && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>⭐ Mes villes favorites</Text>
          {favorites.map((fav) => (
            <FavoriteItem
              key={fav.id}
              city={fav.city_name}
              country={fav.country}
              theme={theme}
              onPress={() => navigation.navigate('Search', {
                screen: 'SearchMain',
                params: { searchQuery: fav.city_name },
              })}
            />
          ))}
        </View>
      )}

      {/* Infos de l'heure */}
      <View style={styles.footer}>
        <Text style={styles.footerText}>
          Dernière mise à jour : {new Date().toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}
        </Text>
        <Text style={styles.footerText}>Tirez vers le bas pour actualiser</Text>
      </View>
    </ScrollView>
  );
};

// Composant interne : item de la liste des favoris
const FavoriteItem = ({ city, country, theme, onPress }) => (
  <TouchableOpacity
    style={[favoriteStyles.item, { backgroundColor: theme.colors.card, borderColor: theme.colors.border }]}
    onPress={onPress}
    activeOpacity={0.8}
  >
    <Text style={favoriteStyles.flag}>⭐</Text>
    <View style={favoriteStyles.info}>
      <Text style={[favoriteStyles.city, { color: theme.colors.text }]}>{city}</Text>
      <Text style={[favoriteStyles.country, { color: theme.colors.textSecondary }]}>{country}</Text>
    </View>
    <Text style={[favoriteStyles.arrow, { color: theme.colors.primary }]}>›</Text>
  </TouchableOpacity>
);

const favoriteStyles = StyleSheet.create({
  item: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
    borderRadius: 12,
    borderWidth: 1,
    marginBottom: 8,
  },
  flag: { fontSize: 20, marginRight: 12 },
  info: { flex: 1 },
  city: { fontSize: 15, fontWeight: '600' },
  country: { fontSize: 12, marginTop: 2 },
  arrow: { fontSize: 22, fontWeight: 'bold' },
});

const createStyles = (theme) =>
  StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: theme.colors.background,
    },
    content: {
      paddingHorizontal: 16,
      paddingTop: 16,
      paddingBottom: 32,
    },
    header: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'flex-start',
      marginBottom: 20,
    },
    greeting: {
      fontSize: 22,
      fontWeight: 'bold',
      color: theme.colors.text,
    },
    locationText: {
      fontSize: 12,
      color: theme.colors.textSecondary,
      marginTop: 4,
    },
    themeButton: {
      backgroundColor: theme.colors.card,
      borderRadius: 12,
      padding: 10,
      borderWidth: 1,
      borderColor: theme.colors.border,
    },
    themeIcon: {
      fontSize: 20,
    },
    searchButton: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: theme.colors.card,
      borderRadius: 14,
      padding: 16,
      marginVertical: 12,
      borderWidth: 1,
      borderColor: theme.colors.border,
    },
    searchIcon: {
      fontSize: 18,
      marginRight: 10,
    },
    searchText: {
      fontSize: 15,
      color: theme.colors.placeholder,
    },
    section: {
      marginTop: 8,
    },
    sectionTitle: {
      fontSize: 17,
      fontWeight: 'bold',
      color: theme.colors.text,
      marginBottom: 12,
    },
    footer: {
      marginTop: 24,
      alignItems: 'center',
      gap: 4,
    },
    footerText: {
      fontSize: 12,
      color: theme.colors.textSecondary,
    },
  });

export default DashboardScreen;
