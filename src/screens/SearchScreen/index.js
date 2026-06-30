// ============================================================
// src/screens/SearchScreen/index.js
// Écran de recherche de villes météo.
//
// Fonctionnalités :
//  - Saisie d'une ville et appel à l'API OpenWeather
//  - Indicateur de chargement pendant la requête
//  - Gestion des erreurs (ville introuvable, réseau...)
//  - Affichage de l'historique de recherche depuis SQLite
//  - Navigation vers WeatherDetailScreen au clic sur un résultat
// ============================================================

import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  Keyboard,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';

import { useTheme } from '../../contexts/ThemeContext';
import { getWeatherByCity } from '../../services/weatherService';
import { getHistory, clearHistory, addToHistory } from '../../database/database';
import WeatherCard from '../../components/WeatherCard';
import LoadingIndicator from '../../components/LoadingIndicator';

const SearchScreen = ({ navigation, route }) => {
  const { theme } = useTheme();
  const styles = createStyles(theme);

  // Pré-remplissage depuis le Dashboard (clic sur un favori)
  const initialQuery = route.params?.searchQuery || '';

  const [query, setQuery] = useState(initialQuery);
  const [result, setResult] = useState(null);        // Résultat de la recherche
  const [history, setHistory] = useState([]);        // Historique SQLite
  const [loading, setLoading] = useState(false);     // Chargement de l'API
  const [hasSearched, setHasSearched] = useState(false); // A-t-on déjà cherché ?

  // Charge l'historique chaque fois que l'écran est actif
  useFocusEffect(
    useCallback(() => {
      loadHistory();
      // Si on vient du Dashboard avec un paramètre, lance la recherche
      if (initialQuery) {
        handleSearch(initialQuery);
      }
    }, [])
  );

  const loadHistory = async () => {
    try {
      const hist = await getHistory();
      setHistory(hist);
    } catch (error) {
      console.error('Erreur chargement historique:', error);
    }
  };

  // ----------------------------------------------------------
  // Lance la recherche météo
  // ----------------------------------------------------------
  const handleSearch = async (cityName = query) => {
    const trimmedCity = cityName.trim();
    if (!trimmedCity) {
      Alert.alert('Champ vide', 'Veuillez entrer le nom d\'une ville.');
      return;
    }

    Keyboard.dismiss();
    setLoading(true);
    setHasSearched(true);
    setResult(null); // Efface le résultat précédent

    try {
      const weatherData = await getWeatherByCity(trimmedCity);
      setResult(weatherData);

      // Sauvegarde dans l'historique SQLite
      await addToHistory(
        weatherData.cityName,
        weatherData.country,
        weatherData.temp,
        weatherData.condition
      );
      await loadHistory(); // Rafraîchit l'historique affiché
    } catch (error) {
      // Affiche l'erreur (ville introuvable, réseau, etc.)
      Alert.alert('Erreur de recherche', error.message);
      setResult(null);
    } finally {
      setLoading(false);
    }
  };

  // ----------------------------------------------------------
  // Suppression de l'historique
  // ----------------------------------------------------------
  const handleClearHistory = () => {
    Alert.alert(
      'Effacer l\'historique',
      'Voulez-vous supprimer tout l\'historique de recherche ?',
      [
        { text: 'Annuler', style: 'cancel' },
        {
          text: 'Effacer',
          style: 'destructive',
          onPress: async () => {
            await clearHistory();
            setHistory([]);
          },
        },
      ]
    );
  };

  // ----------------------------------------------------------
  // Navigation vers l'écran de détail
  // ----------------------------------------------------------
  const goToDetail = (weatherData) => {
    navigation.navigate('WeatherDetail', { weatherData });
  };

  return (
    <View style={styles.container}>
      {/* Barre de recherche */}
      <View style={styles.searchBar}>
        <TextInput
          style={styles.searchInput}
          placeholder="Entrez le nom d'une ville..."
          placeholderTextColor={theme.colors.placeholder}
          value={query}
          onChangeText={setQuery}
          onSubmitEditing={() => handleSearch()}
          returnKeyType="search"
          clearButtonMode="while-editing"
          autoCorrect={false}
        />
        <TouchableOpacity
          style={[styles.searchButton, loading && styles.searchButtonDisabled]}
          onPress={() => handleSearch()}
          disabled={loading}
        >
          <Text style={styles.searchButtonText}>🔍</Text>
        </TouchableOpacity>
      </View>

      <ScrollView
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        {/* Indicateur de chargement */}
        {loading && (
          <LoadingIndicator
            message={`Recherche de "${query}"...`}
            fullScreen={false}
          />
        )}

        {/* Résultat de la recherche */}
        {!loading && result && (
          <View style={styles.resultSection}>
            <Text style={styles.sectionTitle}>Résultat</Text>
            <WeatherCard
              weatherData={result}
              onPress={() => goToDetail(result)}
            />
            <TouchableOpacity
              style={styles.detailButton}
              onPress={() => goToDetail(result)}
            >
              <Text style={styles.detailButtonText}>Voir les détails complets →</Text>
            </TouchableOpacity>
          </View>
        )}

        {/* Message si aucun résultat après une recherche */}
        {!loading && hasSearched && !result && (
          <View style={styles.emptyState}>
            <Text style={styles.emptyIcon}>🔍</Text>
            <Text style={styles.emptyText}>Aucun résultat trouvé</Text>
            <Text style={styles.emptySubtext}>Vérifiez l'orthographe du nom de la ville</Text>
          </View>
        )}

        {/* Historique des recherches */}
        {history.length > 0 && (
          <View style={styles.historySection}>
            <View style={styles.historyHeader}>
              <Text style={styles.sectionTitle}>🕐 Historique</Text>
              <TouchableOpacity onPress={handleClearHistory}>
                <Text style={styles.clearText}>Effacer</Text>
              </TouchableOpacity>
            </View>
            {history.map((item) => (
              <HistoryItem
                key={item.id}
                item={item}
                theme={theme}
                onPress={() => {
                  setQuery(item.city_name);
                  handleSearch(item.city_name);
                }}
              />
            ))}
          </View>
        )}

        {/* Message si historique vide et pas de recherche */}
        {history.length === 0 && !hasSearched && (
          <View style={styles.emptyState}>
            <Text style={styles.emptyIcon}>🌍</Text>
            <Text style={styles.emptyText}>Recherchez une ville</Text>
            <Text style={styles.emptySubtext}>Paris, Londres, Tokyo, New York...</Text>
          </View>
        )}
      </ScrollView>
    </View>
  );
};

// Composant interne : item de l'historique
const HistoryItem = ({ item, theme, onPress }) => (
  <TouchableOpacity
    style={[
      historyStyles.item,
      { backgroundColor: theme.colors.card, borderColor: theme.colors.border },
    ]}
    onPress={onPress}
    activeOpacity={0.8}
  >
    <Text style={historyStyles.icon}>🕐</Text>
    <View style={historyStyles.info}>
      <Text style={[historyStyles.city, { color: theme.colors.text }]}>
        {item.city_name}, {item.country}
      </Text>
      <Text style={[historyStyles.meta, { color: theme.colors.textSecondary }]}>
        {item.temp ? `${Math.round(item.temp)}°C — ` : ''}{item.condition}
      </Text>
    </View>
    <Text style={[historyStyles.arrow, { color: theme.colors.primary }]}>›</Text>
  </TouchableOpacity>
);

const historyStyles = StyleSheet.create({
  item: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
    marginBottom: 8,
  },
  icon: { fontSize: 16, marginRight: 12 },
  info: { flex: 1 },
  city: { fontSize: 14, fontWeight: '600' },
  meta: { fontSize: 12, marginTop: 2, textTransform: 'capitalize' },
  arrow: { fontSize: 20, fontWeight: 'bold' },
});

const createStyles = (theme) =>
  StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: theme.colors.background,
    },
    searchBar: {
      flexDirection: 'row',
      paddingHorizontal: 16,
      paddingVertical: 12,
      gap: 10,
    },
    searchInput: {
      flex: 1,
      backgroundColor: theme.colors.inputBackground,
      borderWidth: 1.5,
      borderColor: theme.colors.border,
      borderRadius: 14,
      paddingHorizontal: 16,
      paddingVertical: 12,
      fontSize: 15,
      color: theme.colors.text,
    },
    searchButton: {
      backgroundColor: theme.colors.primary,
      borderRadius: 14,
      paddingHorizontal: 18,
      justifyContent: 'center',
      alignItems: 'center',
    },
    searchButtonDisabled: {
      opacity: 0.5,
    },
    searchButtonText: {
      fontSize: 18,
    },
    content: {
      paddingHorizontal: 16,
      paddingBottom: 32,
    },
    sectionTitle: {
      fontSize: 17,
      fontWeight: 'bold',
      color: theme.colors.text,
      marginBottom: 12,
    },
    resultSection: {
      marginBottom: 24,
    },
    detailButton: {
      alignItems: 'center',
      paddingVertical: 10,
    },
    detailButtonText: {
      color: theme.colors.primary,
      fontSize: 14,
      fontWeight: '600',
    },
    historySection: {
      marginTop: 8,
    },
    historyHeader: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: 12,
    },
    clearText: {
      color: theme.colors.error,
      fontSize: 13,
      fontWeight: '500',
    },
    emptyState: {
      alignItems: 'center',
      paddingVertical: 48,
    },
    emptyIcon: {
      fontSize: 48,
      marginBottom: 16,
    },
    emptyText: {
      fontSize: 18,
      fontWeight: '600',
      color: theme.colors.text,
      marginBottom: 8,
    },
    emptySubtext: {
      fontSize: 14,
      color: theme.colors.textSecondary,
    },
  });

export default SearchScreen;
