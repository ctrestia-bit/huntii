// src/utils/moderation.ts
// Modération automatique des selfies et photos
// Utilise expo-face-detector pour la détection de visage

import * as FaceDetector from 'expo-face-detector';
import { manipulateAsync, SaveFormat } from 'expo-image-manipulator';

export interface ModerationResult {
  isValid: boolean;
  hasFace: boolean;
  errorMessage?: string;
}

// ─────────────────────────────────────────
// VÉRIFIER QU'UN SELFIE CONTIENT UN VISAGE
// Obligatoire avant tout envoi de selfie HUNTII
// ─────────────────────────────────────────
export const validateSelfie = async (imageUri: string): Promise<ModerationResult> => {
  try {
    // Redimensionne pour accélérer l'analyse
    const resized = await manipulateAsync(
      imageUri,
      [{ resize: { width: 400 } }],
      { format: SaveFormat.JPEG, compress: 0.7 }
    );

    const result = await FaceDetector.detectFacesAsync(resized.uri, {
      mode: FaceDetector.FaceDetectorMode.fast,
      detectLandmarks: FaceDetector.FaceDetectorLandmarks.none,
      runClassifications: FaceDetector.FaceDetectorClassifications.none,
      minDetectionInterval: 0,
      tracking: false,
    });

    if (!result.faces || result.faces.length === 0) {
      return {
        isValid: false,
        hasFace: false,
        errorMessage:
          'Cette photo ne semble pas respecter nos règles d\'utilisation.\nEnvoie un selfie avec ton visage visible 😊',
      };
    }

    // Vérifie que le visage est suffisamment grand (pas trop loin)
    const face = result.faces[0];
    const faceArea = face.bounds.size.width * face.bounds.size.height;
    const imageArea = 400 * 400; // approximatif
    const faceRatio = faceArea / imageArea;

    if (faceRatio < 0.02) {
      return {
        isValid: false,
        hasFace: false,
        errorMessage:
          'Ton visage est trop loin de la caméra.\nApproche-toi un peu pour un vrai selfie ! 🤳',
      };
    }

    return { isValid: true, hasFace: true };
  } catch (error) {
    // En cas d'erreur technique, on laisse passer (fail-open)
    // mais on log pour review manuelle
    console.warn('Face detection error (fail-open):', error);
    return { isValid: true, hasFace: true };
  }
};

// ─────────────────────────────────────────
// VÉRIFICATION CONTENU INAPPROPRIÉ
// Note : la détection de nudité complète nécessite une API cloud
// (Google Vision / AWS Rekognition). Ici on implémente la structure
// + un placeholder que tu peux connecter à ton backend.
// ─────────────────────────────────────────
export const checkForInappropriateContent = async (
  imageUri: string
): Promise<{ isSafe: boolean; reason?: string }> => {
  // TODO : Appeler ton Cloud Function Firebase qui utilise
  // Google Cloud Vision SafeSearch API :
  // POST /api/moderate-image { imageUri }
  // Réponse : { isSafe: boolean, reason?: string }

  // Pour le MVP, on valide côté visage uniquement
  // La modération complète est gérée par les signalements utilisateurs
  return { isSafe: true };
};

// ─────────────────────────────────────────
// VALIDATION COMPLÈTE (face + contenu)
// À appeler avant tout upload de selfie
// ─────────────────────────────────────────
export const fullSelfieValidation = async (
  imageUri: string
): Promise<ModerationResult> => {
  // 1. Vérification du visage
  const faceCheck = await validateSelfie(imageUri);
  if (!faceCheck.isValid) return faceCheck;

  // 2. Vérification contenu (cloud, optionnel pour MVP)
  const contentCheck = await checkForInappropriateContent(imageUri);
  if (!contentCheck.isSafe) {
    return {
      isValid: false,
      hasFace: true,
      errorMessage:
        'Cette photo ne semble pas respecter nos règles d\'utilisation.\nMerci d\'envoyer un selfie approprié.',
    };
  }

  return { isValid: true, hasFace: true };
};
