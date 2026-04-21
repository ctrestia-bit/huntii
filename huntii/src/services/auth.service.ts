// src/services/auth.service.ts
// ─────────────────────────────────────────
// Toute la logique d'authentification Firebase
// ─────────────────────────────────────────

import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  sendPasswordResetEmail,
  updateProfile,
  GoogleAuthProvider,
  signInWithCredential,
  onAuthStateChanged,
  User,
  deleteUser,
  updateEmail,
  updatePassword,
} from 'firebase/auth';
import { doc, setDoc, getDoc, serverTimestamp } from 'firebase/firestore';
import { auth, db } from '../config/firebase';
import { UserProfile } from '../types';

// ─────────────────────────────────────────
// INSCRIPTION email + mot de passe
// ─────────────────────────────────────────
export const registerWithEmail = async (
  email: string,
  password: string,
  firstName: string
): Promise<User> => {
  const credential = await createUserWithEmailAndPassword(auth, email, password);
  const user = credential.user;

  // Met à jour le displayName Firebase
  await updateProfile(user, { displayName: firstName });

  // Crée le document utilisateur dans Firestore
  await createUserDocument(user, { firstName });

  return user;
};

// ─────────────────────────────────────────
// CONNEXION email + mot de passe
// ─────────────────────────────────────────
export const loginWithEmail = async (
  email: string,
  password: string
): Promise<User> => {
  const credential = await signInWithEmailAndPassword(auth, email, password);
  return credential.user;
};

// ─────────────────────────────────────────
// CONNEXION GOOGLE (via Expo AuthSession)
// Appel depuis le composant avec le token Google
// ─────────────────────────────────────────
export const loginWithGoogle = async (idToken: string): Promise<User> => {
  const googleCredential = GoogleAuthProvider.credential(idToken);
  const credential = await signInWithCredential(auth, googleCredential);
  const user = credential.user;

  // Crée le doc uniquement si nouvel utilisateur
  const userDoc = await getDoc(doc(db, 'users', user.uid));
  if (!userDoc.exists()) {
    await createUserDocument(user, {
      firstName: user.displayName?.split(' ')[0] || '',
    });
  }

  return user;
};

// ─────────────────────────────────────────
// RÉINITIALISATION mot de passe
// ─────────────────────────────────────────
export const resetPassword = async (email: string): Promise<void> => {
  await sendPasswordResetEmail(auth, email);
};

// ─────────────────────────────────────────
// DÉCONNEXION
// ─────────────────────────────────────────
export const logout = async (): Promise<void> => {
  await signOut(auth);
};

// ─────────────────────────────────────────
// MODIFIER EMAIL
// ─────────────────────────────────────────
export const changeEmail = async (newEmail: string): Promise<void> => {
  if (!auth.currentUser) throw new Error('Non connecté');
  await updateEmail(auth.currentUser, newEmail);
};

// ─────────────────────────────────────────
// MODIFIER MOT DE PASSE
// ─────────────────────────────────────────
export const changePassword = async (newPassword: string): Promise<void> => {
  if (!auth.currentUser) throw new Error('Non connecté');
  await updatePassword(auth.currentUser, newPassword);
};

// ─────────────────────────────────────────
// SUPPRIMER LE COMPTE
// ─────────────────────────────────────────
export const deleteAccount = async (): Promise<void> => {
  if (!auth.currentUser) throw new Error('Non connecté');
  await deleteUser(auth.currentUser);
};

// ─────────────────────────────────────────
// ÉCOUTER L'ÉTAT D'AUTH
// ─────────────────────────────────────────
export const subscribeToAuthState = (
  callback: (user: User | null) => void
) => {
  return onAuthStateChanged(auth, callback);
};

// ─────────────────────────────────────────
// CRÉER LE DOCUMENT UTILISATEUR (privé)
// ─────────────────────────────────────────
const createUserDocument = async (
  user: User,
  extra: { firstName?: string }
): Promise<void> => {
  const userRef = doc(db, 'users', user.uid);

  await setDoc(userRef, {
    uid: user.uid,
    email: user.email,
    firstName: extra.firstName || '',
    displayName: user.displayName || extra.firstName || '',
    photoURL: user.photoURL || '',
    photos: [],
    onboardingCompleted: false,
    isVerified: false,
    isBlocked: false,
    createdAt: serverTimestamp(),
    lastActive: serverTimestamp(),
    settings: {
      ageMin: 18,
      ageMax: 45,
      distanceMax: 50,
      showMe: true,
      notifications: true,
    },
  });
};
