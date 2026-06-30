// ============================================================
// src/screens/ProfileScreen/index.js
// Écran du profil utilisateur.
//
// Fonctionnalités :
//  - Affichage des informations du compte Firebase
//  - Toggle mode sombre/clair
//  - Gestion des favoris (liste + suppression)
//  - Déconnexion sécurisée
// ============================================================

import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  Switch,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';

import { useAuth } from '../../contexts/AuthContext';
import { useTheme } from '../../contexts/ThemeContext';
import { getFavorites, removeFromFavorites, clearHistory } from '../../database/database';

const ProfileScreen = () => {
  const { user, logout } = useAuth();
  const { theme, isDark, toggleTheme } = useTheme();
  const styles = createStyles(theme);

  const [favorites, setFavorites] = useState([]);

  // Recharge les favoris à chaque visite de l'écran
  useFocusEffect(
    useCallback(() => {
      loadFavorites();
    }, [])
  );

  const loadFavorites = async () => {
    try {
      const favs = await getFavorites();
      setFavorites(favs);
    } catch (error) {
      console.error('Erreur chargement favoris:', error);
    }
  };

  // ----------------------------------------------------------
  // Suppression d'un favori
  // ----------------------------------------------------------
  const handleRemoveFavorite = (cityName) => {
    Alert.alert(
      'Retirer des favoris',
      `Retirer ${cityName} de vos favoris ?`,
      [
        { text: 'Annuler', style: 'cancel' },
        {
          text: 'Retirer',
          style: 'destructive',
          onPress: async () => {
            await removeFromFavorites(cityName);
            await loadFavorites();
          },
        },
      ]
    );
  };

  // ----------------------------------------------------------
  // Déconnexion avec confirmation
  // ----------------------------------------------------------
  const handleLogout = () => {
    Alert.alert(
      'Se déconnecter',
      'Êtes-vous sûr de vouloir vous déconnecter ?',
      [
        { text: 'Annuler', style: 'cancel' },
        {
          text: 'Déconnexion',
          style: 'destructive',
          onPress: async () => {
            try {
              await logout();
              // AuthContext met à jour 'user' à null → navigation vers Auth automatique
            } catch (error) {
              Alert.alert('Erreur', 'Impossible de se déconnecter. Réessayez.');
            }
          },
        },
      ]
    );
  };

  // ----------------------------------------------------------
  // Nettoyage des données locales
  // ----------------------------------------------------------
  const handleClearData = () => {
    Alert.alert(
      'Effacer les données',
      'Cela supprimera tout l\'historique de recherche. Les favoris ne seront pas affectés.',
      [
        { text: 'Annuler', style: 'cancel' },
        {
          text: 'Effacer',
          style: 'destructive',
          onPress: async () => {
            await clearHistory();
            Alert.alert('Historique effacé', 'L\'historique de recherche a été supprimé.');
          },
        },
      ]
    );
  };

  // Formatage de la date de création du compte
  const createdAt = user?.metadata?.creationTime
    ? new Date(user.metadata.creationTime).toLocaleDateString('fr-FR', {
        day: '2-digit',
        month: 'long',
        year: 'numeric',
      })
    : 'Inconnue';

  const userName = user?.email?.split('@')[0] || 'Utilisateur';

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >
      {/* Avatar et infos principales */}
      <View style={styles.profileCard}>
        <View style={styles.avatar}>
          <Text style={styles.avatarLetter}>
            {userName.charAt(0).toUpperCase()}
          </Text>
        </View>
        <Text style={styles.userName}>{userName}</Text>
        <Text style={styles.userEmail}>{user?.email}</Text>
        <View style={styles.badge}>
          <Text style={styles.badgeText}>✓ Email vérifié</Text>
        </View>
      </View>

      {/* Informations du compte */}
      <SectionHeader title="Informations du compte" theme={theme} />
      <View style={styles.card}>
        <InfoRow label="Email" value={user?.email} theme={theme} />
        <Divider theme={theme} />
        <InfoRow label="Membre depuis" value={createdAt} theme={theme} />
        <Divider theme={theme} />
        <InfoRow label="UID Firebase" value={user?.uid?.slice(0, 12) + '...'} theme={theme} />
      </View>

      {/* Préférences */}
      <SectionHeader title="Préférences" theme={theme} />
      <View style={styles.card}>
        <View style={styles.settingRow}>
          <View style={styles.settingInfo}>
            <Text style={styles.settingIcon}>{isDark ? '🌙' : '☀️'}</Text>
            <View>
              <Text style={[styles.settingLabel, { color: theme.colors.text }]}>Mode sombre</Text>
              <Text style={[styles.settingSubLabel, { color: theme.colors.textSecondary }]}>
                {isDark ? 'Activé' : 'Désactivé'}
              </Text>
            </View>
          </View>
          <Switch
            value={isDark}
            onValueChange={toggleTheme}
            trackColor={{ false: theme.colors.border, true: theme.colors.primary }}
            thumbColor="#FFFFFF"
          />
        </View>
      </View>

      {/* Favoris */}
      <SectionHeader
        title={`Mes favoris (${favorites.length})`}
        theme={theme}
      />
      <View style={styles.card}>
        {favorites.length === 0 ? (
          <View style={styles.emptyFavorites}>
            <Text style={styles.emptyFavIcon}>⭐</Text>
            <Text style={[styles.emptyFavText, { color: theme.colors.textSecondary }]}>
              Aucune ville en favori.{'\n'}Recherchez une ville et appuyez sur ☆ pour l'ajouter.
            </Text>
          </View>
        ) : (
          favorites.map((fav, index) => (
            <View key={fav.id}>
              <View style={styles.favoriteRow}>
                <Text style={styles.favStarIcon}>⭐</Text>
                <View style={styles.favInfo}>
                  <Text style={[styles.favCity, { color: theme.colors.text }]}>{fav.city_name}</Text>
                  <Text style={[styles.favCountry, { color: theme.colors.textSecondary }]}>{fav.country}</Text>
                </View>
                <TouchableOpacity
                  onPress={() => handleRemoveFavorite(fav.city_name)}
                  style={styles.removeButton}
                >
                  <Text style={[styles.removeText, { color: theme.colors.error }]}>Retirer</Text>
                </TouchableOpacity>
              </View>
              {index < favorites.length - 1 && <Divider theme={theme} />}
            </View>
          ))
        )}
      </View>

      {/* Actions dangereuses */}
      <SectionHeader title="Données" theme={theme} />
      <View style={styles.card}>
        <TouchableOpacity style={styles.actionRow} onPress={handleClearData}>
          <Text style={styles.actionIcon}>🗑️</Text>
          <Text style={[styles.actionLabel, { color: theme.colors.warning }]}>
            Effacer l'historique de recherche
          </Text>
        </TouchableOpacity>
      </View>

      {/* Bouton de déconnexion */}
      <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
        <Text style={styles.logoutIcon}>🚪</Text>
        <Text style={styles.logoutText}>Se déconnecter</Text>
      </TouchableOpacity>

      {/* Version */}
      <Text style={styles.version}>Weather Secure App v1.0.0</Text>
    </ScrollView>
  );
};

// ---- Composants internes réutilisables ----

const SectionHeader = ({ title, theme }) => (
  <Text style={[sectionStyles.header, { color: theme.colors.textSecondary }]}>{title}</Text>
);

const InfoRow = ({ label, value, theme }) => (
  <View style={infoStyles.row}>
    <Text style={[infoStyles.label, { color: theme.colors.textSecondary }]}>{label}</Text>
    <Text style={[infoStyles.value, { color: theme.colors.text }]}>{value}</Text>
  </View>
);

const Divider = ({ theme }) => (
  <View style={[{ height: 1, backgroundColor: theme.colors.border, marginVertical: 4 }]} />
);

const sectionStyles = StyleSheet.create({
  header: { fontSize: 12, fontWeight: '600', textTransform: 'uppercase', letterSpacing: 1, marginTop: 24, marginBottom: 8, marginLeft: 4 },
});

const infoStyles = StyleSheet.create({
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 12 },
  label: { fontSize: 14 },
  value: { fontSize: 14, fontWeight: '500', maxWidth: '60%', textAlign: 'right' },
});

const createStyles = (theme) =>
  StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: theme.colors.background,
    },
    content: {
      paddingHorizontal: 16,
      paddingTop: 20,
      paddingBottom: 48,
    },
    profileCard: {
      backgroundColor: theme.colors.weatherBg,
      borderRadius: 24,
      padding: 28,
      alignItems: 'center',
      marginBottom: 8,
    },
    avatar: {
      width: 80,
      height: 80,
      borderRadius: 40,
      backgroundColor: 'rgba(255,255,255,0.25)',
      justifyContent: 'center',
      alignItems: 'center',
      marginBottom: 12,
    },
    avatarLetter: {
      fontSize: 36,
      fontWeight: 'bold',
      color: '#FFFFFF',
    },
    userName: {
      fontSize: 22,
      fontWeight: 'bold',
      color: '#FFFFFF',
    },
    userEmail: {
      fontSize: 14,
      color: 'rgba(255,255,255,0.75)',
      marginTop: 4,
    },
    badge: {
      backgroundColor: 'rgba(0,200,100,0.2)',
      borderRadius: 20,
      paddingHorizontal: 12,
      paddingVertical: 4,
      marginTop: 12,
    },
    badgeText: {
      color: '#A5F3C4',
      fontSize: 12,
      fontWeight: '600',
    },
    card: {
      backgroundColor: theme.colors.card,
      borderRadius: 16,
      paddingHorizontal: 16,
      borderWidth: 1,
      borderColor: theme.colors.border,
    },
    settingRow: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingVertical: 14,
    },
    settingInfo: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 12,
    },
    settingIcon: {
      fontSize: 22,
    },
    settingLabel: {
      fontSize: 15,
      fontWeight: '500',
    },
    settingSubLabel: {
      fontSize: 12,
      marginTop: 2,
    },
    emptyFavorites: {
      alignItems: 'center',
      paddingVertical: 24,
    },
    emptyFavIcon: {
      fontSize: 32,
      marginBottom: 10,
    },
    emptyFavText: {
      fontSize: 13,
      textAlign: 'center',
      lineHeight: 20,
    },
    favoriteRow: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingVertical: 12,
    },
    favStarIcon: {
      fontSize: 18,
      marginRight: 12,
    },
    favInfo: {
      flex: 1,
    },
    favCity: {
      fontSize: 15,
      fontWeight: '600',
    },
    favCountry: {
      fontSize: 12,
      marginTop: 2,
    },
    removeButton: {
      paddingHorizontal: 4,
    },
    removeText: {
      fontSize: 13,
      fontWeight: '500',
    },
    actionRow: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingVertical: 14,
      gap: 12,
    },
    actionIcon: {
      fontSize: 20,
    },
    actionLabel: {
      fontSize: 15,
      fontWeight: '500',
    },
    logoutButton: {
      flexDirection: 'row',
      backgroundColor: '#FEE2E2',
      borderRadius: 14,
      paddingVertical: 16,
      alignItems: 'center',
      justifyContent: 'center',
      marginTop: 24,
      gap: 10,
      borderWidth: 1,
      borderColor: '#FECACA',
    },
    logoutIcon: {
      fontSize: 20,
    },
    logoutText: {
      color: '#DC2626',
      fontSize: 16,
      fontWeight: 'bold',
    },
    version: {
      textAlign: 'center',
      fontSize: 12,
      color: theme.colors.textSecondary,
      marginTop: 24,
    },
  });

export default ProfileScreen;
