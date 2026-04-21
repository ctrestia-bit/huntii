// src/services/storage.service.ts
// ─────────────────────────────────────────
// Upload de photos, selfies et médias vers Firebase Storage
// ─────────────────────────────────────────

import {
  ref,
  uploadBytes,
  getDownloadURL,
  deleteObject,
} from 'firebase/storage';
import { storage } from '../config/firebase';

// ─────────────────────────────────────────
// Convertit une URI locale en Blob
// ─────────────────────────────────────────
const uriToBlob = async (uri: string): Promise<Blob> => {
  const response = await fetch(uri);
  return response.blob();
};

// ─────────────────────────────────────────
// UPLOAD PHOTO DE PROFIL
// Chemin : profiles/{uid}/main.jpg
// ─────────────────────────────────────────
export const uploadProfilePhoto = async (
  uid: string,
  imageUri: string
): Promise<string> => {
  const blob = await uriToBlob(imageUri);
  const storageRef = ref(storage, `profiles/${uid}/main.jpg`);
  await uploadBytes(storageRef, blob, { contentType: 'image/jpeg' });
  return getDownloadURL(storageRef);
};

// ─────────────────────────────────────────
// UPLOAD PHOTO SUPPLÉMENTAIRE
// Chemin : profiles/{uid}/photos/{timestamp}.jpg
// ─────────────────────────────────────────
export const uploadAdditionalPhoto = async (
  uid: string,
  imageUri: string
): Promise<string> => {
  const blob = await uriToBlob(imageUri);
  const filename = `${Date.now()}.jpg`;
  const storageRef = ref(storage, `profiles/${uid}/photos/${filename}`);
  await uploadBytes(storageRef, blob, { contentType: 'image/jpeg' });
  return getDownloadURL(storageRef);
};

// ─────────────────────────────────────────
// UPLOAD SELFIE AUTHENTIQUE (lors d'un like)
// Chemin : selfies/{fromUid}/to_{toUid}_{timestamp}.jpg
// Ces selfies sont PRIVÉS — accès contrôlé par les règles Storage
// ─────────────────────────────────────────
export const uploadAuthenticSelfie = async (
  fromUid: string,
  toUid: string,
  imageUri: string
): Promise<string> => {
  const blob = await uriToBlob(imageUri);
  const filename = `to_${toUid}_${Date.now()}.jpg`;
  const storageRef = ref(storage, `selfies/${fromUid}/${filename}`);
  await uploadBytes(storageRef, blob, { contentType: 'image/jpeg' });
  return getDownloadURL(storageRef);
};

// ─────────────────────────────────────────
// UPLOAD IMAGE DANS LE CHAT
// Chemin : chats/{matchId}/images/{uid}_{timestamp}.jpg
// ─────────────────────────────────────────
export const uploadChatImage = async (
  matchId: string,
  senderUid: string,
  imageUri: string
): Promise<string> => {
  const blob = await uriToBlob(imageUri);
  const filename = `${senderUid}_${Date.now()}.jpg`;
  const storageRef = ref(storage, `chats/${matchId}/images/${filename}`);
  await uploadBytes(storageRef, blob, { contentType: 'image/jpeg' });
  return getDownloadURL(storageRef);
};

// ─────────────────────────────────────────
// UPLOAD VIDÉO DANS LE CHAT
// Chemin : chats/{matchId}/videos/{uid}_{timestamp}.mp4
// ─────────────────────────────────────────
export const uploadChatVideo = async (
  matchId: string,
  senderUid: string,
  videoUri: string
): Promise<string> => {
  const blob = await uriToBlob(videoUri);
  const filename = `${senderUid}_${Date.now()}.mp4`;
  const storageRef = ref(storage, `chats/${matchId}/videos/${filename}`);
  await uploadBytes(storageRef, blob, { contentType: 'video/mp4' });
  return getDownloadURL(storageRef);
};

// ─────────────────────────────────────────
// SUPPRIMER UN FICHIER (pour éphémérité)
// ─────────────────────────────────────────
export const deleteStorageFile = async (url: string): Promise<void> => {
  try {
    const fileRef = ref(storage, url);
    await deleteObject(fileRef);
  } catch (error) {
    console.error('Erreur suppression fichier:', error);
  }
};
