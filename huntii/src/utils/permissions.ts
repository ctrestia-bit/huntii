// src/utils/permissions.ts

import * as ImagePicker from 'expo-image-picker';
import { Camera } from 'expo-camera';
import { Alert } from 'react-native';

// Demander permission caméra
export const requestCameraPermission = async (): Promise<boolean> => {
  const { status } = await Camera.requestCameraPermissionsAsync();
  if (status !== 'granted') {
    Alert.alert(
      'Permission requise',
      'HUNTII a besoin d\'accéder à ta caméra pour les selfies authentiques.',
      [{ text: 'OK' }]
    );
    return false;
  }
  return true;
};

// Demander permission galerie
export const requestGalleryPermission = async (): Promise<boolean> => {
  const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
  if (status !== 'granted') {
    Alert.alert(
      'Permission requise',
      'HUNTII a besoin d\'accéder à ta galerie pour envoyer des photos.',
      [{ text: 'OK' }]
    );
    return false;
  }
  return true;
};

// Ouvrir la galerie et choisir une image
export const pickImageFromGallery = async (): Promise<string | null> => {
  const hasPermission = await requestGalleryPermission();
  if (!hasPermission) return null;

  const result = await ImagePicker.launchImageLibraryAsync({
    mediaTypes: ImagePicker.MediaTypeOptions.Images,
    allowsEditing: true,
    aspect: [1, 1],
    quality: 0.8,
  });

  if (!result.canceled && result.assets[0]) {
    return result.assets[0].uri;
  }
  return null;
};

// Ouvrir la galerie et choisir une vidéo
export const pickVideoFromGallery = async (): Promise<string | null> => {
  const hasPermission = await requestGalleryPermission();
  if (!hasPermission) return null;

  const result = await ImagePicker.launchImageLibraryAsync({
    mediaTypes: ImagePicker.MediaTypeOptions.Videos,
    quality: 0.8,
    videoMaxDuration: 60,
  });

  if (!result.canceled && result.assets[0]) {
    return result.assets[0].uri;
  }
  return null;
};
