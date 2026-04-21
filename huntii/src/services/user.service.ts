// src/services/user.service.ts

import {
  doc, getDoc, updateDoc, serverTimestamp,
  collection, query, where, getDocs, limit, setDoc, orderBy
} from 'firebase/firestore';
import { db } from '../config/firebase';
import { UserProfile, SearchFilters } from '../types';
import { calculateDistance } from '../utils/geolocation';

export const getUserProfile = async (uid: string): Promise<UserProfile | null> => {
  const snap = await getDoc(doc(db, 'users', uid));
  return snap.exists() ? (snap.data() as UserProfile) : null;
};

export const updateUserProfile = async (
  uid: string, data: Partial<UserProfile>
): Promise<void> => {
  await updateDoc(doc(db, 'users', uid), { ...data, lastActive: serverTimestamp() });
};

export const saveOnboardingAnswers = async (
  uid: string, answers: Partial<UserProfile>
): Promise<void> => {
  await updateDoc(doc(db, 'users', uid), {
    ...answers, onboardingCompleted: true, lastActive: serverTimestamp(),
  });
  await setDoc(doc(db, 'onboardingAnswers', uid), {
    uid, answers, completedAt: serverTimestamp(),
  });
};

// ─────────────────────────────────────────
// RECHERCHE AVEC FILTRES GÉOGRAPHIQUES + CRITÈRES
// ─────────────────────────────────────────
export const searchProfiles = async (
  currentUid: string,
  filters: SearchFilters,
  excludeUids: string[] = []
): Promise<UserProfile[]> => {
  const toExclude = [...new Set([currentUid, ...excludeUids])];

  const constraints: any[] = [
    where('onboardingCompleted', '==', true),
    where('isBlocked', '==', false),
    where('isSuspended', '==', false),
    where('settings.showMe', '==', true),
    limit(150),
  ];

  if (filters.gender && filters.gender !== 'all') {
    constraints.push(where('gender', '==', filters.gender));
  }

  const q = query(collection(db, 'users'), ...constraints);
  const snap = await getDocs(q);
  let profiles: UserProfile[] = [];

  snap.forEach((d) => {
    const data = d.data() as UserProfile;
    if (toExclude.includes(data.uid)) return;
    if (data.age < filters.ageMin || data.age > filters.ageMax) return;

    if (filters.location && data.location?.latitude) {
      const dist = calculateDistance(
        filters.location.latitude, filters.location.longitude,
        data.location.latitude, data.location.longitude
      );
      if (dist > filters.distanceMax) return;
      (data as any)._distance = Math.round(dist);
    }

    if (filters.interests.length > 0) {
      const hasCommon = filters.interests.some((i) => data.interests?.includes(i));
      if (!hasCommon) return;
    }

    if (filters.relationshipType !== 'all' &&
      data.relationshipType !== filters.relationshipType) return;

    profiles.push(data);
  });

  profiles.sort((a, b) => {
    const bBoost = b.boostScore || 0;
    const aBoost = a.boostScore || 0;
    if (bBoost !== aBoost) return bBoost - aBoost;
    return ((a as any)._distance ?? 9999) - ((b as any)._distance ?? 9999);
  });

  return profiles;
};

export const getDiscoveryProfiles = async (
  currentUid: string,
  genderPreference: string,
  excludeUids: string[],
  currentLat?: number,
  currentLng?: number,
  limitCount = 20
): Promise<UserProfile[]> => {
  const toExclude = [...new Set([currentUid, ...excludeUids])];

  const q = query(
    collection(db, 'users'),
    where('onboardingCompleted', '==', true),
    where('isBlocked', '==', false),
    where('isSuspended', '==', false),
    where('settings.showMe', '==', true),
    limit(limitCount + toExclude.length + 20)
  );

  const snap = await getDocs(q);
  let profiles: UserProfile[] = [];

  snap.forEach((d) => {
    const data = d.data() as UserProfile;
    if (toExclude.includes(data.uid)) return;
    if (genderPreference !== 'all' && data.gender !== genderPreference) return;
    if (currentLat && currentLng && data.location?.latitude) {
      (data as any)._distance = Math.round(calculateDistance(
        currentLat, currentLng, data.location.latitude, data.location.longitude
      ));
    }
    profiles.push(data);
  });

  profiles.sort((a, b) => (b.boostScore || 0) - (a.boostScore || 0));
  return profiles.slice(0, limitCount);
};

export const updateLastActive = async (uid: string): Promise<void> => {
  await updateDoc(doc(db, 'users', uid), { lastActive: serverTimestamp() });
};

export const getWhoViewedMyProfile = async (uid: string): Promise<string[]> => {
  const q = query(
    collection(db, 'profileViews'),
    where('viewedUid', '==', uid),
    orderBy('createdAt', 'desc'),
    limit(50)
  );
  const snap = await getDocs(q);
  return [...new Set(snap.docs.map((d) => d.data().viewerUid as string))].filter(v => v !== uid);
};
