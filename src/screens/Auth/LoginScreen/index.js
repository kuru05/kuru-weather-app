// ============================================================
// src/screens/Auth/LoginScreen/index.js
// Écran de connexion utilisateur.
//
// Flux :
//  1. L'utilisateur saisit email + mot de passe
//  2. Joi valide les champs côté client (sans appel réseau)
//  3. Si valide → appel Firebase Authentication
//  4. Si connecté → AuthContext met à jour l'état → navigation auto
// ============================================================

import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  Alert,
} from 'react-native';
import { useAuth } from '../../../contexts/AuthContext';
import { useTheme } from '../../../contexts/ThemeContext';
import { loginSchema, validate } from '../../../validation/schemas';

const LoginScreen = ({ navigation }) => {
  const { login } = useAuth();
  const { theme } = useTheme();
  const styles = createStyles(theme);

  // --- État des champs du formulaire ---
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  // --- Erreurs de validation Joi (par champ) ---
  const [errors, setErrors] = useState({});

  // --- État de chargement (pendant l'appel Firebase) ---
  const [isLoading, setIsLoading] = useState(false);

  // ----------------------------------------------------------
  // Soumission du formulaire
  // ----------------------------------------------------------
  const handleLogin = async () => {
    // Étape 1 : Validation Joi — vérifie les règles côté client
    const { isValid, errors: validationErrors } = validate(loginSchema, { email, password });

    if (!isValid) {
      // Affiche les erreurs sous les champs correspondants
      setErrors(validationErrors);
      return; // Bloque la soumission
    }

    // Réinitialise les erreurs si tout est valide
    setErrors({});
    setIsLoading(true);

    try {
      // Étape 2 : Appel à Firebase Authentication
      await login(email.trim(), password);
      // Si succès, AuthContext met à jour l'état 'user'
      // → AppNavigator redirige automatiquement vers le Dashboard
    } catch (error) {
      // Traduction des codes d'erreur Firebase en messages lisibles
      const message = getFirebaseError(error.code);
      Alert.alert('Erreur de connexion', message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.keyboardView}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView
        contentContainerStyle={styles.container}
        keyboardShouldPersistTaps="handled"
      >
        {/* Logo / Titre */}
        <View style={styles.header}>
          <Text style={styles.logo}>⛅</Text>
          <Text style={styles.title}>Weather Secure</Text>
          <Text style={styles.subtitle}>Connectez-vous pour continuer</Text>
        </View>

        {/* Formulaire */}
        <View style={styles.form}>
          {/* Champ Email */}
          <View style={styles.fieldContainer}>
            <Text style={styles.label}>Adresse email</Text>
            <TextInput
              style={[styles.input, errors.email && styles.inputError]}
              placeholder="exemple@email.com"
              placeholderTextColor={theme.colors.placeholder}
              value={email}
              onChangeText={(text) => {
                setEmail(text);
                // Efface l'erreur dès que l'utilisateur modifie le champ
                if (errors.email) setErrors((prev) => ({ ...prev, email: null }));
              }}
              keyboardType="email-address"
              autoCapitalize="none"
              autoCorrect={false}
              autoComplete="email"
            />
            {/* Message d'erreur Joi sous le champ */}
            {errors.email ? <Text style={styles.errorText}>{errors.email}</Text> : null}
          </View>

          {/* Champ Mot de passe */}
          <View style={styles.fieldContainer}>
            <Text style={styles.label}>Mot de passe</Text>
            <View style={styles.passwordContainer}>
              <TextInput
                style={[styles.inputPassword, errors.password && styles.inputError]}
                placeholder="Votre mot de passe"
                placeholderTextColor={theme.colors.placeholder}
                value={password}
                onChangeText={(text) => {
                  setPassword(text);
                  if (errors.password) setErrors((prev) => ({ ...prev, password: null }));
                }}
                secureTextEntry={!showPassword}
                autoComplete="password"
              />
              <TouchableOpacity
                style={styles.eyeButton}
                onPress={() => setShowPassword((prev) => !prev)}
              >
                <Text style={styles.eyeIcon}>{showPassword ? '🙈' : '👁️'}</Text>
              </TouchableOpacity>
            </View>
            {errors.password ? <Text style={styles.errorText}>{errors.password}</Text> : null}
          </View>

          {/* Lien mot de passe oublié */}
          <TouchableOpacity
            style={styles.forgotLink}
            onPress={() => navigation.navigate('ForgotPassword')}
          >
            <Text style={styles.forgotText}>Mot de passe oublié ?</Text>
          </TouchableOpacity>

          {/* Bouton de connexion */}
          <TouchableOpacity
            style={[styles.button, isLoading && styles.buttonDisabled]}
            onPress={handleLogin}
            disabled={isLoading}
          >
            <Text style={styles.buttonText}>
              {isLoading ? 'Connexion en cours...' : 'Se connecter'}
            </Text>
          </TouchableOpacity>
        </View>

        {/* Lien vers l'inscription */}
        <View style={styles.footer}>
          <Text style={styles.footerText}>Pas encore de compte ? </Text>
          <TouchableOpacity onPress={() => navigation.navigate('Register')}>
            <Text style={styles.footerLink}>S'inscrire</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

// ----------------------------------------------------------
// Traduit les codes d'erreur Firebase en messages utilisateur
// ----------------------------------------------------------
const getFirebaseError = (code) => {
  const errors = {
    'auth/invalid-email': 'Format d\'email invalide.',
    'auth/user-not-found': 'Aucun compte trouvé avec cet email.',
    'auth/wrong-password': 'Mot de passe incorrect.',
    'auth/invalid-credential': 'Email ou mot de passe incorrect.',
    'auth/too-many-requests': 'Trop de tentatives. Compte temporairement bloqué.',
    'auth/network-request-failed': 'Erreur réseau. Vérifiez votre connexion.',
    'auth/user-disabled': 'Ce compte a été désactivé.',
  };
  return errors[code] || 'Une erreur inattendue s\'est produite. Réessayez.';
};

const createStyles = (theme) =>
  StyleSheet.create({
    keyboardView: {
      flex: 1,
      backgroundColor: theme.colors.background,
    },
    container: {
      flexGrow: 1,
      paddingHorizontal: 24,
      paddingVertical: 40,
      justifyContent: 'center',
    },
    header: {
      alignItems: 'center',
      marginBottom: 40,
    },
    logo: {
      fontSize: 64,
      marginBottom: 12,
    },
    title: {
      fontSize: 28,
      fontWeight: 'bold',
      color: theme.colors.text,
    },
    subtitle: {
      fontSize: 15,
      color: theme.colors.textSecondary,
      marginTop: 6,
    },
    form: {
      gap: 4,
    },
    fieldContainer: {
      marginBottom: 16,
    },
    label: {
      fontSize: 14,
      fontWeight: '600',
      color: theme.colors.text,
      marginBottom: 8,
    },
    input: {
      backgroundColor: theme.colors.inputBackground,
      borderWidth: 1.5,
      borderColor: theme.colors.border,
      borderRadius: 12,
      paddingHorizontal: 16,
      paddingVertical: 14,
      fontSize: 15,
      color: theme.colors.text,
    },
    inputError: {
      borderColor: theme.colors.error,
    },
    passwordContainer: {
      flexDirection: 'row',
      alignItems: 'center',
    },
    inputPassword: {
      flex: 1,
      backgroundColor: theme.colors.inputBackground,
      borderWidth: 1.5,
      borderColor: theme.colors.border,
      borderRadius: 12,
      paddingHorizontal: 16,
      paddingVertical: 14,
      fontSize: 15,
      color: theme.colors.text,
    },
    eyeButton: {
      position: 'absolute',
      right: 14,
      padding: 4,
    },
    eyeIcon: {
      fontSize: 18,
    },
    errorText: {
      color: theme.colors.error,
      fontSize: 12,
      marginTop: 6,
      marginLeft: 4,
    },
    forgotLink: {
      alignSelf: 'flex-end',
      marginBottom: 24,
    },
    forgotText: {
      color: theme.colors.primary,
      fontSize: 14,
      fontWeight: '500',
    },
    button: {
      backgroundColor: theme.colors.primary,
      borderRadius: 14,
      paddingVertical: 16,
      alignItems: 'center',
      shadowColor: theme.colors.primary,
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.3,
      shadowRadius: 8,
      elevation: 4,
    },
    buttonDisabled: {
      opacity: 0.6,
    },
    buttonText: {
      color: '#FFFFFF',
      fontSize: 16,
      fontWeight: 'bold',
    },
    footer: {
      flexDirection: 'row',
      justifyContent: 'center',
      marginTop: 32,
    },
    footerText: {
      color: theme.colors.textSecondary,
      fontSize: 14,
    },
    footerLink: {
      color: theme.colors.primary,
      fontSize: 14,
      fontWeight: 'bold',
    },
  });

export default LoginScreen;
