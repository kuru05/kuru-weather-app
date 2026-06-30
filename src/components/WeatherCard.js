// ============================================================
// src/components/WeatherCard.js
// Carte météo réutilisable affichant un résumé des données météo.
//
// Utilisée sur le Dashboard et dans les résultats de recherche.
// ============================================================

import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { useTheme } from '../contexts/ThemeContext';

/**
 * Props :
 * - weatherData (object) : données formatées par weatherService
 * - onPress (function)   : callback lors du clic sur la carte
 * - onFavorite (function): callback pour ajouter/retirer des favoris (optionnel)
 * - isFav (bool)         : true si la ville est en favori
 * - compact (bool)       : version compacte pour les listes (défaut: false)
 */
const WeatherCard = ({ weatherData, onPress, onFavorite, isFav = false, compact = false }) => {
  const { theme } = useTheme();
  const styles = createStyles(theme);

  if (!weatherData) return null;

  return (
    <TouchableOpacity
      style={[styles.card, compact && styles.cardCompact]}
      onPress={onPress}
      activeOpacity={0.85}
    >
      {/* En-tête : ville + pays */}
      <View style={styles.header}>
        <View style={styles.cityContainer}>
          <Text style={styles.cityName}>{weatherData.cityName}</Text>
          <Text style={styles.country}>{weatherData.country}</Text>
        </View>

        {/* Bouton favori */}
        {onFavorite && (
          <TouchableOpacity onPress={onFavorite} style={styles.favButton}>
            <Text style={styles.favIcon}>{isFav ? '★' : '☆'}</Text>
          </TouchableOpacity>
        )}
      </View>

      {/* Corps : emoji + température */}
      <View style={styles.body}>
        <Text style={styles.emoji}>{weatherData.emoji}</Text>
        <View style={styles.tempContainer}>
          <Text style={styles.temp}>{weatherData.temp}°C</Text>
          <Text style={styles.condition}>{weatherData.condition}</Text>
        </View>
      </View>

      {/* Pied : détails (masqués en mode compact) */}
      {!compact && (
        <View style={styles.details}>
          <DetailItem icon="💧" label="Humidité" value={`${weatherData.humidity}%`} theme={theme} />
          <DetailItem icon="💨" label="Vent" value={`${weatherData.windSpeed} m/s`} theme={theme} />
          <DetailItem icon="🌡️" label="Ressenti" value={`${weatherData.feelsLike}°C`} theme={theme} />
        </View>
      )}
    </TouchableOpacity>
  );
};

// Sous-composant interne pour chaque ligne de détail
const DetailItem = ({ icon, label, value, theme }) => (
  <View style={detailStyles.item}>
    <Text style={detailStyles.icon}>{icon}</Text>
    <Text style={[detailStyles.value, { color: theme.colors.text }]}>{value}</Text>
  </View>
);

const detailStyles = StyleSheet.create({
  item: {
    alignItems: 'center',
    flex: 1,
  },
  icon: {
    fontSize: 18,
    marginBottom: 2,
  },
  value: {
    fontSize: 13,
    fontWeight: '600',
  },
});

const createStyles = (theme) =>
  StyleSheet.create({
    card: {
      backgroundColor: theme.colors.weatherBg,
      borderRadius: 20,
      padding: 20,
      marginVertical: 8,
      marginHorizontal: 4,
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.2,
      shadowRadius: 8,
      elevation: 5,
    },
    cardCompact: {
      paddingVertical: 14,
      paddingHorizontal: 16,
      borderRadius: 14,
    },
    header: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'flex-start',
      marginBottom: 12,
    },
    cityContainer: {
      flex: 1,
    },
    cityName: {
      fontSize: 22,
      fontWeight: 'bold',
      color: '#FFFFFF',
    },
    country: {
      fontSize: 14,
      color: 'rgba(255,255,255,0.7)',
      marginTop: 2,
    },
    favButton: {
      padding: 4,
    },
    favIcon: {
      fontSize: 24,
      color: '#FFD700',
    },
    body: {
      flexDirection: 'row',
      alignItems: 'center',
      marginBottom: 16,
    },
    emoji: {
      fontSize: 56,
      marginRight: 16,
    },
    tempContainer: {
      flex: 1,
    },
    temp: {
      fontSize: 42,
      fontWeight: 'bold',
      color: '#FFFFFF',
      lineHeight: 48,
    },
    condition: {
      fontSize: 16,
      color: 'rgba(255,255,255,0.85)',
      textTransform: 'capitalize',
      marginTop: 2,
    },
    details: {
      flexDirection: 'row',
      justifyContent: 'space-around',
      backgroundColor: 'rgba(0,0,0,0.15)',
      borderRadius: 12,
      paddingVertical: 10,
      paddingHorizontal: 8,
    },
  });

export default WeatherCard;
