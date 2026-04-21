// src/utils/geolocation.ts
// Géolocalisation + calcul de distance + geohash pour Firestore

import * as ExpoLocation from 'expo-location';
import { Location } from '../types';

// ─────────────────────────────────────────
// ENCODAGE GEOHASH (simplifié, précision 5)
// Utilisé pour les requêtes géographiques Firestore
// ─────────────────────────────────────────
const BASE32 = '0123456789bcdefghjkmnpqrstuvwxyz';

export const encodeGeohash = (lat: number, lng: number, precision = 5): string => {
  let hash = '';
  let isEven = true;
  let bit = 0;
  let ch = 0;
  let minLat = -90, maxLat = 90;
  let minLng = -180, maxLng = 180;

  while (hash.length < precision) {
    if (isEven) {
      const mid = (minLng + maxLng) / 2;
      if (lng > mid) { ch = (ch << 1) | 1; minLng = mid; }
      else { ch = ch << 1; maxLng = mid; }
    } else {
      const mid = (minLat + maxLat) / 2;
      if (lat > mid) { ch = (ch << 1) | 1; minLat = mid; }
      else { ch = ch << 1; maxLat = mid; }
    }
    isEven = !isEven;
    if (++bit === 5) { hash += BASE32[ch]; bit = 0; ch = 0; }
  }
  return hash;
};

// ─────────────────────────────────────────
// OBTENIR LA POSITION ACTUELLE
// ─────────────────────────────────────────
export const getCurrentLocation = async (): Promise<{ latitude: number; longitude: number } | null> => {
  const { status } = await ExpoLocation.requestForegroundPermissionsAsync();
  if (status !== 'granted') return null;

  const pos = await ExpoLocation.getCurrentPositionAsync({ accuracy: ExpoLocation.Accuracy.Balanced });
  return { latitude: pos.coords.latitude, longitude: pos.coords.longitude };
};

// ─────────────────────────────────────────
// REVERSE GEOCODING (coords → ville)
// ─────────────────────────────────────────
export const reverseGeocode = async (
  latitude: number,
  longitude: number
): Promise<{ city: string; country: string }> => {
  try {
    const results = await ExpoLocation.reverseGeocodeAsync({ latitude, longitude });
    if (results.length > 0) {
      return {
        city: results[0].city || results[0].district || 'Ville inconnue',
        country: results[0].country || 'FR',
      };
    }
  } catch {}
  return { city: 'Ville inconnue', country: 'FR' };
};

// ─────────────────────────────────────────
// GEOCODING (ville → coords)
// ─────────────────────────────────────────
export const geocodeCity = async (
  cityName: string
): Promise<{ latitude: number; longitude: number } | null> => {
  try {
    const results = await ExpoLocation.geocodeAsync(cityName);
    if (results.length > 0) {
      return { latitude: results[0].latitude, longitude: results[0].longitude };
    }
  } catch {}
  return null;
};

// ─────────────────────────────────────────
// CONSTRUIRE UN OBJET Location COMPLET
// ─────────────────────────────────────────
export const buildLocation = async (
  latitude: number,
  longitude: number
): Promise<Location> => {
  const { city, country } = await reverseGeocode(latitude, longitude);
  return {
    city,
    country,
    latitude,
    longitude,
    geohash: encodeGeohash(latitude, longitude, 5),
  };
};

// ─────────────────────────────────────────
// CALCUL DE DISTANCE (formule Haversine)
// Retourne la distance en km entre deux coordonnées
// ─────────────────────────────────────────
export const calculateDistance = (
  lat1: number, lng1: number,
  lat2: number, lng2: number
): number => {
  const R = 6371; // rayon Terre en km
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
};

const toRad = (deg: number) => (deg * Math.PI) / 180;

// ─────────────────────────────────────────
// FORMATER LA DISTANCE POUR L'AFFICHAGE
// ─────────────────────────────────────────
export const formatDistance = (km: number): string => {
  if (km < 1) return 'À moins d\'1 km';
  if (km < 10) return `À ${Math.round(km)} km`;
  return `À ${Math.round(km / 5) * 5} km`;
};

// ─────────────────────────────────────────
// VOISINS GEOHASH (pour requêtes de proximité)
// Retourne les geohashes voisins pour couvrir une zone
// ─────────────────────────────────────────
export const getGeohashRange = (
  latitude: number,
  longitude: number,
  distanceKm: number
): { lower: string; upper: string } => {
  // Approximation : 1 degré lat ≈ 111 km
  const latDelta = distanceKm / 111;
  const lngDelta = distanceKm / (111 * Math.cos(toRad(latitude)));

  const lowerHash = encodeGeohash(latitude - latDelta, longitude - lngDelta, 4);
  const upperHash = encodeGeohash(latitude + latDelta, longitude + lngDelta, 4);

  return { lower: lowerHash, upper: upperHash };
};
