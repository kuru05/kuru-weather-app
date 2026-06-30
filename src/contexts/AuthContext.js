// ============================================================
// src/contexts/AuthContext.js
// Contexte global d'authentification Firebase.
//
// Ce contexte écoute en temps réel les changements d'état de
// connexion (onAuthStateChanged) et expose l'utilisateur courant
// à toute l'application via le hook useAuth().
// ============================================================

import React, { createContext, useState, useEffect, useContext } from 'react';
import {
  onAuthStateChanged,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut,
  sendPasswordResetEmail,
} from 'firebase/auth';
import { auth } from '../config/firebase';

// Création du contexte
const AuthContext = createContext(undefined);

// ============================================================
// AuthProvider — à envelopper autour de la navigation
// ============================================================
export const AuthProvider = ({ children }) => {
  // L'utilisateur connecté (objet Firebase) ou null si déconnecté
  const [user, setUser] = useState(null);

  // true pendant que Firebase vérifie l'état initial de connexion
  const [loading, setLoading] = useState(true);

  // Écoute les changements d'état d'authentification Firebase
  // (connexion, déconnexion, expiration de session...)
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (firebaseUser) => {
      setUser(firebaseUser);   // null = déconnecté, objet = connecté
      setLoading(false);       // la vérification initiale est terminée
    });

    // Nettoyage : arrête l'écoute quand le composant est démonté
    return () => unsubscribe();
  }, []);

  // ----------------------------------------------------------
  // Fonctions d'authentification exposées aux écrans
  // Elles retournent une promesse pour gérer les erreurs
  // ----------------------------------------------------------

  /** Connexion avec email + mot de passe */
  const login = (email, password) =>
    signInWithEmailAndPassword(auth, email, password);

  /** Inscription avec email + mot de passe */
  const register = (email, password) =>
    createUserWithEmailAndPassword(auth, email, password);

  /** Déconnexion */
  const logout = () => signOut(auth);

  /** Envoi d'un email de réinitialisation de mot de passe */
  const resetPassword = (email) =>
    sendPasswordResetEmail(auth, email);

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout, resetPassword }}>
      {children}
    </AuthContext.Provider>
  );
};

// ============================================================
// Hook personnalisé — utilisation : const { user, login } = useAuth();
// ============================================================
export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth doit être utilisé à l\'intérieur d\'un AuthProvider');
  }
  return context;
};
