// ============================================================
// src/validation/schemas.js
// Schémas de validation Joi pour les formulaires d'authentification.
//
// Joi permet de définir des règles précises pour valider les données
// AVANT de les envoyer à Firebase, évitant ainsi des appels réseau inutiles
// et améliorant l'expérience utilisateur.
// ============================================================

import Joi from 'joi';

// ============================================================
// Schéma de connexion (Login)
// ============================================================
export const loginSchema = Joi.object({
  email: Joi.string()
    .email({ tlds: { allow: false } }) // Valide le format email (ex: user@example.com)
    .required()
    .messages({
      'string.email': 'Veuillez entrer une adresse email valide.',
      'string.empty': 'L\'email est obligatoire.',
      'any.required': 'L\'email est obligatoire.',
    }),

  password: Joi.string()
    .min(6) // Firebase requiert 6 caractères minimum
    .required()
    .messages({
      'string.min': 'Le mot de passe doit contenir au moins 6 caractères.',
      'string.empty': 'Le mot de passe est obligatoire.',
      'any.required': 'Le mot de passe est obligatoire.',
    }),
});

// ============================================================
// Schéma d'inscription (Register) — règles plus strictes
// ============================================================
export const registerSchema = Joi.object({
  email: Joi.string()
    .email({ tlds: { allow: false } })
    .required()
    .messages({
      'string.email': 'Veuillez entrer une adresse email valide.',
      'string.empty': 'L\'email est obligatoire.',
      'any.required': 'L\'email est obligatoire.',
    }),

  password: Joi.string()
    .min(8)                                    // Minimum 8 caractères
    .pattern(/[A-Z]/, 'majuscule')             // Au moins 1 lettre majuscule
    .pattern(/[0-9]/, 'chiffre')               // Au moins 1 chiffre
    .pattern(/[!@#$%^&*(),.?":{}|<>]/, 'spécial') // Au moins 1 caractère spécial
    .required()
    .messages({
      'string.min': 'Le mot de passe doit contenir au moins 8 caractères.',
      'string.pattern.name': 'Le mot de passe doit contenir au moins une {#name}.',
      'string.empty': 'Le mot de passe est obligatoire.',
      'any.required': 'Le mot de passe est obligatoire.',
    }),

  confirmPassword: Joi.string()
    .valid(Joi.ref('password')) // Doit être identique au champ "password"
    .required()
    .messages({
      'any.only': 'Les mots de passe ne correspondent pas.',
      'string.empty': 'La confirmation du mot de passe est obligatoire.',
      'any.required': 'La confirmation du mot de passe est obligatoire.',
    }),
});

// ============================================================
// Schéma de réinitialisation de mot de passe
// ============================================================
export const forgotPasswordSchema = Joi.object({
  email: Joi.string()
    .email({ tlds: { allow: false } })
    .required()
    .messages({
      'string.email': 'Veuillez entrer une adresse email valide.',
      'string.empty': 'L\'email est obligatoire.',
      'any.required': 'L\'email est obligatoire.',
    }),
});

// ============================================================
// Fonction utilitaire de validation
// Retourne un objet { isValid, errors }
// ============================================================
export const validate = (schema, data) => {
  // abortEarly: false → collecte TOUTES les erreurs, pas seulement la première
  const { error } = schema.validate(data, { abortEarly: false });

  if (!error) {
    return { isValid: true, errors: {} };
  }

  // Transforme le tableau d'erreurs Joi en objet clé/message
  // Ex: { email: "Email invalide", password: "Mot de passe trop court" }
  const errors = {};
  error.details.forEach((detail) => {
    const field = detail.path[0]; // Nom du champ (email, password, etc.)
    errors[field] = detail.message;
  });

  return { isValid: false, errors };
};
