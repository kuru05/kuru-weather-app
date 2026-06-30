// ============================================================
// src/screens/WeatherDetailScreen/index.js
// Écran de détail complet de la météo d'une ville.
//
// Reçoit les données météo via les paramètres de navigation.
// Fonctionnalités :
//  - Affichage de tous les détails météo (temp, humidité, vent, etc.)
//  - Ajout/retrait de la ville en favoris (SQLite)
//  - Lever/coucher du soleil
// ============================================================

import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
} from 'react-native';

import { useTheme } from '../../contexts/ThemeContext';
import { addToFavorites, removeFromFavorites, isFavorite } from '../../database/database';

const WeatherDetailScreen = ({ route, navigation }) => {
  const { theme } = useTheme();
  const styles = createStyles(theme);

  // Récupération des données météo passées par la navigation
  const { weatherData } = route.params;

  const [favorite, setFavorite] = useState(false);

  // Vérifie si la ville est déjà en favori au chargement
  useEffect(() => {
    checkFavorite();
    // Titre dynamique de la barre de navigation
    navigation.setOptions({ title: `${weatherData.cityName}, ${weatherData.country}` });
  }, []);

  const checkFavorite = async () => {
    const fav = await isFavorite(weatherData.cityName);
    setFavorite(fav);
  };

  // ----------------------------------------------------------
  // Basculer favori / non-favori
  // ----------------------------------------------------------
  const toggleFavorite = async () => {
    try {
      if (favorite) {
        await removeFromFavorites(weatherData.cityName);
        setFavorite(false);
        Alert.alert('Retiré des favoris', `${weatherData.cityName} a été retiré de vos favoris.`);
      } else {
        await addToFavorites(weatherData.cityName, weatherData.country);
        setFavorite(true);
        Alert.alert('Ajouté aux favoris ⭐', `${weatherData.cityName} a été ajouté à vos favoris !`);
      }
    } catch (error) {
      Alert.alert('Erreur', 'Impossible de modifier les favoris.');
    }
  };

  // Formatage des heures de lever/coucher du soleil
  const formatTime = (date) =>
    date?.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' }) || '--:--';

  // Conversion des degrés en direction cardinale
  const getWindDirection = (deg) => {
    const dirs = ['N', 'NE', 'E', 'SE', 'S', 'SO', 'O', 'NO'];
    return dirs[Math.round(deg / 45) % 8];
  };

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >
      {/* En-tête météo */}
      <View style={styles.heroCard}>
        <View style={styles.heroTop}>
          <View>
            <Text style={styles.cityName}>{weatherData.cityName}</Text>
            <Text style={styles.country}>{weatherData.country}</Text>
          </View>
          <TouchableOpacity onPress={toggleFavorite} style={styles.favButton}>
            <Text style={styles.favIcon}>{favorite ? '★' : '☆'}</Text>
            <Text style={styles.favLabel}>{favorite ? 'Retiré' : 'Favori'}</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.heroMain}>
          <Text style={styles.emoji}>{weatherData.emoji}</Text>
          <View>
            <Text style={styles.temp}>{weatherData.temp}°C</Text>
            <Text style={styles.condition}>{weatherData.condition}</Text>
          </View>
        </View>

        <View style={styles.minMax}>
          <Text style={styles.minMaxText}>↓ {weatherData.tempMin}°C</Text>
          <Text style={styles.minMaxSep}>·</Text>
          <Text style={styles.minMaxText}>Ressenti {weatherData.feelsLike}°C</Text>
          <Text style={styles.minMaxSep}>·</Text>
          <Text style={styles.minMaxText}>↑ {weatherData.tempMax}°C</Text>
        </View>
      </View>

      {/* Grille des détails */}
      <Text style={styles.sectionTitle}>Détails météorologiques</Text>
      <View style={styles.grid}>
        <DetailCard
          icon="💧"
          label="Humidité"
          value={`${weatherData.humidity}%`}
          theme={theme}
        />
        <DetailCard
          icon="💨"
          label="Vent"
          value={`${weatherData.windSpeed} m/s`}
          subValue={getWindDirection(weatherData.windDirection)}
          theme={theme}
        />
        <DetailCard
          icon="🌡️"
          label="Pression"
          value={`${weatherData.pressure} hPa`}
          theme={theme}
        />
        <DetailCard
          icon="☁️"
          label="Couverture nuageuse"
          value={`${weatherData.cloudiness}%`}
          theme={theme}
        />
        {weatherData.visibility !== null && (
          <DetailCard
            icon="👁️"
            label="Visibilité"
            value={`${weatherData.visibility} km`}
            theme={theme}
          />
        )}
        <DetailCard
          icon="🌅"
          label="Lever du soleil"
          value={formatTime(weatherData.sunrise)}
          theme={theme}
        />
        <DetailCard
          icon="🌇"
          label="Coucher du soleil"
          value={formatTime(weatherData.sunset)}
          theme={theme}
        />
        <DetailCard
          icon="📍"
          label="Coordonnées"
          value={`${weatherData.coords?.lat?.toFixed(2)}°N`}
          subValue={`${weatherData.coords?.lon?.toFixed(2)}°E`}
          theme={theme}
        />
      </View>

      {/* Timestamp de la dernière mise à jour */}
      <Text style={styles.updatedAt}>
        Données mesurées le{' '}
        {weatherData.updatedAt?.toLocaleString('fr-FR', {
          day: '2-digit',
          month: 'long',
          hour: '2-digit',
          minute: '2-digit',
        })}
      </Text>
    </ScrollView>
  );
};

// Composant interne : carte de détail individuelle
const DetailCard = ({ icon, label, value, subValue, theme }) => (
  <View style={[detailStyles.card, { backgroundColor: theme.colors.card, borderColor: theme.colors.border }]}>
    <Text style={detailStyles.icon}>{icon}</Text>
    <Text style={[detailStyles.label, { color: theme.colors.textSecondary }]}>{label}</Text>
    <Text style={[detailStyles.value, { color: theme.colors.text }]}>{value}</Text>
    {subValue && (
      <Text style={[detailStyles.subValue, { color: theme.colors.primary }]}>{subValue}</Text>
    )}
  </View>
);

const detailStyles = StyleSheet.create({
  card: {
    width: '47%',
    borderRadius: 14,
    borderWidth: 1,
    padding: 16,
    marginBottom: 12,
    alignItems: 'center',
  },
  icon: { fontSize: 28, marginBottom: 6 },
  label: { fontSize: 11, textTransform: 'uppercase', letterSpacing: 0.5, marginBottom: 4 },
  value: { fontSize: 18, fontWeight: 'bold' },
  subValue: { fontSize: 12, fontWeight: '600', marginTop: 2 },
});

const createStyles = (theme) =>
  StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: theme.colors.background,
    },
    content: {
      paddingHorizontal: 16,
      paddingVertical: 16,
      paddingBottom: 40,
    },
    heroCard: {
      backgroundColor: theme.colors.weatherBg,
      borderRadius: 24,
      padding: 24,
      marginBottom: 24,
    },
    heroTop: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'flex-start',
      marginBottom: 16,
    },
    cityName: {
      fontSize: 26,
      fontWeight: 'bold',
      color: '#FFFFFF',
    },
    country: {
      fontSize: 14,
      color: 'rgba(255,255,255,0.7)',
      marginTop: 4,
    },
    favButton: {
      alignItems: 'center',
    },
    favIcon: {
      fontSize: 28,
      color: '#FFD700',
    },
    favLabel: {
      fontSize: 10,
      color: 'rgba(255,255,255,0.8)',
      marginTop: 2,
    },
    heroMain: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 16,
      marginBottom: 16,
    },
    emoji: {
      fontSize: 72,
    },
    temp: {
      fontSize: 52,
      fontWeight: 'bold',
      color: '#FFFFFF',
      lineHeight: 56,
    },
    condition: {
      fontSize: 18,
      color: 'rgba(255,255,255,0.85)',
      textTransform: 'capitalize',
      marginTop: 4,
    },
    minMax: {
      flexDirection: 'row',
      backgroundColor: 'rgba(0,0,0,0.15)',
      borderRadius: 12,
      paddingVertical: 10,
      paddingHorizontal: 16,
      justifyContent: 'center',
      gap: 8,
    },
    minMaxText: {
      color: 'rgba(255,255,255,0.9)',
      fontSize: 14,
      fontWeight: '500',
    },
    minMaxSep: {
      color: 'rgba(255,255,255,0.4)',
      fontSize: 14,
    },
    sectionTitle: {
      fontSize: 18,
      fontWeight: 'bold',
      color: theme.colors.text,
      marginBottom: 16,
    },
    grid: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      justifyContent: 'space-between',
    },
    updatedAt: {
      fontSize: 12,
      color: theme.colors.textSecondary,
      textAlign: 'center',
      marginTop: 8,
    },
  });

export default WeatherDetailScreen;
