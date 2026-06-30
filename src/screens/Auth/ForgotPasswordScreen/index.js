// ============================================================
// src/screens/Auth/ForgotPasswordScreen/index.js
// Écran de réinitialisation du mot de passe.
//
// Firebase envoie un email avec un lien de réinitialisation.
// Joi valide le format de l'email avant l'appel Firebase.
// ============================================================

import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  Alert,
} from 'react-native';
import { useAuth } from '../../../contexts/AuthContext';
import { useTheme } from '../../../contexts/ThemeContext';
import { forgotPasswordSchema, validate } from '../../../validation/schemas';

const ForgotPasswordScreen = ({ navigation }) => {
  const { resetPassword } = useAuth();
  const { theme } = useTheme();
  const styles = createStyles(theme);

  const [email, setEmail] = useState('');
  const [errors, setErrors] = useState({});
  const [isLoading, setIsLoading] = useState(false);
  const [emailSent, setEmailSent] = useState(false); // Affichage de confirmation

  const handleReset = async () => {
    // Validation Joi de l'email
    const { isValid, errors: validationErrors } = validate(forgotPasswordSchema, { email });

    if (!isValid) {
      setErrors(validationErrors);
      return;
    }

    setErrors({});
    setIsLoading(true);

    try {
      await resetPassword(email.trim());
      // Affiche l'état de confirmation au lieu d'une alerte
      setEmailSent(true);
    } catch (error) {
      const message = getFirebaseError(error.code);
      Alert.alert('Erreur', message);
    } finally {
      setIsLoading(false);
    }
  };

  // -- Vue de confirmation après envoi de l'email --
  if (emailSent) {
    return (
      <View style={styles.successContainer}>
        <Text style={styles.successIcon}>📧</Text>
        <Text style={styles.successTitle}>Email envoyé !</Text>
        <Text style={styles.successText}>
          Un lien de réinitialisation a été envoyé à{' '}
          <Text style={styles.emailHighlight}>{email}</Text>.
          {'\n\n'}
          Vérifiez votre boîte de réception (et les spams).
        </Text>
        <TouchableOpacity
          style={styles.button}
          onPress={() => navigation.navigate('Login')}
        >
          <Text style={styles.buttonText}>Retour à la connexion</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <KeyboardAvoidingView
      style={styles.keyboardView}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <View style={styles.container}>
        {/* En-tête */}
        <View style={styles.header}>
          <Text style={styles.icon}>🔑</Text>
          <Text style={styles.title}>Mot de passe oublié ?</Text>
          <Text style={styles.subtitle}>
            Entrez votre email et nous vous enverrons un lien pour le réinitialiser.
          </Text>
        </View>

        {/* Champ email */}
        <View style={styles.fieldContainer}>
          <Text style={styles.label}>Adresse email</Text>
          <TextInput
            style={[styles.input, errors.email && styles.inputError]}
            placeholder="exemple@email.com"
            placeholderTextColor={theme.colors.placeholder}
            value={email}
            onChangeText={(text) => {
              setEmail(text);
              if (errors.email) setErrors({});
            }}
            keyboardType="email-address"
            autoCapitalize="none"
            autoCorrect={false}
          />
          {errors.email ? <Text style={styles.errorText}>{errors.email}</Text> : null}
        </View>

        {/* Bouton envoyer */}
        <TouchableOpacity
          style={[styles.button, isLoading && styles.buttonDisabled]}
          onPress={handleReset}
          disabled={isLoading}
        >
          <Text style={styles.buttonText}>
            {isLoading ? 'Envoi en cours...' : 'Envoyer le lien'}
          </Text>
        </TouchableOpacity>

        {/* Retour */}
        <TouchableOpacity
          style={styles.backLink}
          onPress={() => navigation.goBack()}
        >
          <Text style={styles.backText}>← Retour à la connexion</Text>
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
};

const getFirebaseError = (code) => {
  const errors = {
    'auth/user-not-found': 'Aucun compte associé à cet email.',
    'auth/invalid-email': 'Format d\'email invalide.',
    'auth/network-request-failed': 'Erreur réseau. Vérifiez votre connexion.',
  };
  return errors[code] || 'Une erreur s\'est produite. Réessayez.';
};

const createStyles = (theme) =>
  StyleSheet.create({
    keyboardView: {
      flex: 1,
      backgroundColor: theme.colors.background,
    },
    container: {
      flex: 1,
      paddingHorizontal: 24,
      paddingVertical: 48,
      justifyContent: 'center',
    },
    header: {
      alignItems: 'center',
      marginBottom: 40,
    },
    icon: {
      fontSize: 56,
      marginBottom: 16,
    },
    title: {
      fontSize: 24,
      fontWeight: 'bold',
      color: theme.colors.text,
      marginBottom: 12,
    },
    subtitle: {
      fontSize: 14,
      color: theme.colors.textSecondary,
      textAlign: 'center',
      lineHeight: 20,
    },
    fieldContainer: {
      marginBottom: 24,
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
    errorText: {
      color: theme.colors.error,
      fontSize: 12,
      marginTop: 6,
      marginLeft: 4,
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
    backLink: {
      alignItems: 'center',
      marginTop: 24,
    },
    backText: {
      color: theme.colors.primary,
      fontSize: 14,
      fontWeight: '500',
    },
    // Vue de succès
    successContainer: {
      flex: 1,
      backgroundColor: theme.colors.background,
      paddingHorizontal: 24,
      justifyContent: 'center',
      alignItems: 'center',
    },
    successIcon: {
      fontSize: 72,
      marginBottom: 24,
    },
    successTitle: {
      fontSize: 26,
      fontWeight: 'bold',
      color: theme.colors.text,
      marginBottom: 16,
    },
    successText: {
      fontSize: 15,
      color: theme.colors.textSecondary,
      textAlign: 'center',
      lineHeight: 22,
      marginBottom: 40,
    },
    emailHighlight: {
      color: theme.colors.primary,
      fontWeight: '600',
    },
  });

export default ForgotPasswordScreen;
