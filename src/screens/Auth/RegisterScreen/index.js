// ============================================================
// src/screens/Auth/RegisterScreen/index.js
// Écran d'inscription utilisateur avec validation Joi stricte.
//
// Règles du mot de passe imposées par Joi :
//  - Minimum 8 caractères
//  - Au moins 1 lettre majuscule
//  - Au moins 1 chiffre
//  - Au moins 1 caractère spécial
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
import { registerSchema, validate } from '../../../validation/schemas';

const RegisterScreen = ({ navigation }) => {
  const { register } = useAuth();
  const { theme } = useTheme();
  const styles = createStyles(theme);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [errors, setErrors] = useState({});
  const [isLoading, setIsLoading] = useState(false);

  // ----------------------------------------------------------
  // Indicateur de force du mot de passe (visuel)
  // ----------------------------------------------------------
  const getPasswordStrength = () => {
    let score = 0;
    if (password.length >= 8) score++;
    if (/[A-Z]/.test(password)) score++;
    if (/[0-9]/.test(password)) score++;
    if (/[!@#$%^&*(),.?":{}|<>]/.test(password)) score++;
    return score; // 0 à 4
  };

  const strengthLabels = ['', 'Faible', 'Moyen', 'Bon', 'Fort'];
  const strengthColors = ['', theme.colors.error, '#FF9800', '#FFC107', theme.colors.success];
  const strength = getPasswordStrength();

  // ----------------------------------------------------------
  // Soumission du formulaire d'inscription
  // ----------------------------------------------------------
  const handleRegister = async () => {
    // Validation Joi de tous les champs (email, password, confirmPassword)
    const { isValid, errors: validationErrors } = validate(registerSchema, {
      email,
      password,
      confirmPassword,
    });

    if (!isValid) {
      setErrors(validationErrors);
      return;
    }

    setErrors({});
    setIsLoading(true);

    try {
      // Création du compte Firebase
      await register(email.trim(), password);
      // Succès : AuthContext met à jour 'user' → navigation automatique
      Alert.alert('Compte créé !', 'Bienvenue sur Weather Secure App 🎉');
    } catch (error) {
      const message = getFirebaseError(error.code);
      Alert.alert('Erreur d\'inscription', message);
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
        showsVerticalScrollIndicator={false}
      >
        {/* En-tête */}
        <View style={styles.header}>
          <Text style={styles.logo}>🌤️</Text>
          <Text style={styles.title}>Créer un compte</Text>
          <Text style={styles.subtitle}>Rejoignez Weather Secure App</Text>
        </View>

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
                if (errors.email) setErrors((p) => ({ ...p, email: null }));
              }}
              keyboardType="email-address"
              autoCapitalize="none"
              autoCorrect={false}
              autoComplete="email"
            />
            {errors.email ? <Text style={styles.errorText}>{errors.email}</Text> : null}
          </View>

          {/* Champ Mot de passe */}
          <View style={styles.fieldContainer}>
            <Text style={styles.label}>Mot de passe</Text>
            <View style={styles.passwordContainer}>
              <TextInput
                style={[styles.inputPassword, errors.password && styles.inputError]}
                placeholder="Min. 8 car., majuscule, chiffre, spécial"
                placeholderTextColor={theme.colors.placeholder}
                value={password}
                onChangeText={(text) => {
                  setPassword(text);
                  if (errors.password) setErrors((p) => ({ ...p, password: null }));
                }}
                secureTextEntry={!showPassword}
              />
              <TouchableOpacity
                style={styles.eyeButton}
                onPress={() => setShowPassword((p) => !p)}
              >
                <Text>{showPassword ? '🙈' : '👁️'}</Text>
              </TouchableOpacity>
            </View>
            {errors.password ? (
              <Text style={styles.errorText}>{errors.password}</Text>
            ) : null}

            {/* Barre de force du mot de passe */}
            {password.length > 0 && (
              <View style={styles.strengthContainer}>
                <View style={styles.strengthBars}>
                  {[1, 2, 3, 4].map((level) => (
                    <View
                      key={level}
                      style={[
                        styles.strengthBar,
                        {
                          backgroundColor:
                            strength >= level
                              ? strengthColors[strength]
                              : theme.colors.border,
                        },
                      ]}
                    />
                  ))}
                </View>
                <Text style={[styles.strengthLabel, { color: strengthColors[strength] }]}>
                  {strengthLabels[strength]}
                </Text>
              </View>
            )}

            {/* Checklist des règles du mot de passe */}
            <View style={styles.rulesList}>
              <RuleItem text="8 caractères minimum" valid={password.length >= 8} theme={theme} />
              <RuleItem text="Une lettre majuscule" valid={/[A-Z]/.test(password)} theme={theme} />
              <RuleItem text="Un chiffre" valid={/[0-9]/.test(password)} theme={theme} />
              <RuleItem text="Un caractère spécial (!@#...)" valid={/[!@#$%^&*(),.?":{}|<>]/.test(password)} theme={theme} />
            </View>
          </View>

          {/* Confirmation du mot de passe */}
          <View style={styles.fieldContainer}>
            <Text style={styles.label}>Confirmer le mot de passe</Text>
            <View style={styles.passwordContainer}>
              <TextInput
                style={[styles.inputPassword, errors.confirmPassword && styles.inputError]}
                placeholder="Répétez votre mot de passe"
                placeholderTextColor={theme.colors.placeholder}
                value={confirmPassword}
                onChangeText={(text) => {
                  setConfirmPassword(text);
                  if (errors.confirmPassword) setErrors((p) => ({ ...p, confirmPassword: null }));
                }}
                secureTextEntry={!showConfirm}
              />
              <TouchableOpacity
                style={styles.eyeButton}
                onPress={() => setShowConfirm((p) => !p)}
              >
                <Text>{showConfirm ? '🙈' : '👁️'}</Text>
              </TouchableOpacity>
            </View>
            {errors.confirmPassword ? (
              <Text style={styles.errorText}>{errors.confirmPassword}</Text>
            ) : null}
          </View>

          {/* Bouton d'inscription */}
          <TouchableOpacity
            style={[styles.button, isLoading && styles.buttonDisabled]}
            onPress={handleRegister}
            disabled={isLoading}
          >
            <Text style={styles.buttonText}>
              {isLoading ? 'Création du compte...' : 'Créer mon compte'}
            </Text>
          </TouchableOpacity>
        </View>

        {/* Lien vers la connexion */}
        <View style={styles.footer}>
          <Text style={styles.footerText}>Déjà un compte ? </Text>
          <TouchableOpacity onPress={() => navigation.navigate('Login')}>
            <Text style={styles.footerLink}>Se connecter</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

// Composant interne : affiche une règle avec ✓ ou ✗
const RuleItem = ({ text, valid, theme }) => (
  <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 4 }}>
    <Text style={{ color: valid ? theme.colors.success : theme.colors.textSecondary, fontSize: 12 }}>
      {valid ? '✓ ' : '✗ '}
      {text}
    </Text>
  </View>
);

const getFirebaseError = (code) => {
  const errors = {
    'auth/email-already-in-use': 'Cette adresse email est déjà utilisée.',
    'auth/invalid-email': 'Format d\'email invalide.',
    'auth/weak-password': 'Mot de passe trop faible.',
    'auth/network-request-failed': 'Erreur réseau. Vérifiez votre connexion.',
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
      paddingVertical: 32,
    },
    header: {
      alignItems: 'center',
      marginBottom: 32,
    },
    logo: {
      fontSize: 56,
      marginBottom: 10,
    },
    title: {
      fontSize: 26,
      fontWeight: 'bold',
      color: theme.colors.text,
    },
    subtitle: {
      fontSize: 14,
      color: theme.colors.textSecondary,
      marginTop: 4,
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
    errorText: {
      color: theme.colors.error,
      fontSize: 12,
      marginTop: 6,
      marginLeft: 4,
    },
    strengthContainer: {
      flexDirection: 'row',
      alignItems: 'center',
      marginTop: 8,
      gap: 8,
    },
    strengthBars: {
      flexDirection: 'row',
      gap: 4,
      flex: 1,
    },
    strengthBar: {
      flex: 1,
      height: 4,
      borderRadius: 2,
    },
    strengthLabel: {
      fontSize: 12,
      fontWeight: '600',
      minWidth: 40,
    },
    rulesList: {
      marginTop: 8,
      paddingLeft: 4,
    },
    button: {
      backgroundColor: theme.colors.primary,
      borderRadius: 14,
      paddingVertical: 16,
      alignItems: 'center',
      marginTop: 8,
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
      marginTop: 28,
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

export default RegisterScreen;
