// src/services/match.service.ts

import {
  collection,
  query,
  where,
  onSnapshot,
  orderBy,
  getDoc,
  doc,
  updateDoc,
} from 'firebase/firestore';
import { db } from '../config/firebase';
import { Match, UserProfile } from '../types';
import { getUserProfile } from './user.service';

// ─────────────────────────────────────────
// ÉCOUTER LES MATCHS EN TEMPS RÉEL
// ─────────────────────────────────────────
export const subscribeToMatches = (
  uid: string,
  callback: (matches: Match[]) => void
) => {
  const q = query(
    collection(db, 'matches'),
    where('users', 'array-contains', uid),
    orderBy('createdAt', 'desc')
  );

  return onSnapshot(q, (snap) => {
    const matches: Match[] = [];
    snap.forEach((d) => matches.push({ id: d.id, ...d.data() } as Match));
    callback(matches);
  });
};

// ─────────────────────────────────────────
// RÉCUPÉRER UN MATCH + LE PROFIL DE L'AUTRE
// ─────────────────────────────────────────
export const getMatchWithOtherUser = async (
  matchId: string,
  currentUid: string
): Promise<{ match: Match; otherUser: UserProfile } | null> => {
  const matchSnap = await getDoc(doc(db, 'matches', matchId));
  if (!matchSnap.exists()) return null;

  const match = { id: matchSnap.id, ...matchSnap.data() } as Match;
  const otherUid = match.users.find((u) => u !== currentUid);
  if (!otherUid) return null;

  const otherUser = await getUserProfile(otherUid);
  if (!otherUser) return null;

  return { match, otherUser };
};

// ─────────────────────────────────────────
// MARQUER LE MATCH COMME LU
// ─────────────────────────────────────────
export const markMatchAsRead = async (
  matchId: string,
  uid: string
): Promise<void> => {
  await updateDoc(doc(db, 'matches', matchId), {
    [`unreadCount.${uid}`]: 0,
  });
};
