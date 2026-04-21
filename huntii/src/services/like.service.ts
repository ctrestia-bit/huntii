// src/services/like.service.ts

import {
  doc, setDoc, getDoc, collection, query,
  where, getDocs, serverTimestamp, addDoc
} from 'firebase/firestore';
import { db } from '../config/firebase';
import { Like, Match, LikeType } from '../types';
import {
  notifyNewLike, notifyNewMatch, notifySelfieRevealed
} from './notification.service';

export const sendLike = async (
  fromUid: string,
  toUid: string,
  type: LikeType,
  selfieURL?: string
): Promise<Match | null> => {
  const likeId = `${fromUid}_${toUid}`;

  await setDoc(doc(db, 'likes', likeId), {
    id: likeId, fromUid, toUid, type,
    selfieURL: selfieURL || null,
    selfieRevealed: false,
    createdAt: serverTimestamp(),
  });

  // Notifie la cible qu'elle a reçu un like
  await notifyNewLike(toUid);

  // Vérifie like réciproque
  const reverseLikeSnap = await getDoc(doc(db, 'likes', `${toUid}_${fromUid}`));
  if (!reverseLikeSnap.exists()) return null;

  const reverseLike = reverseLikeSnap.data() as Like;
  const selfiesRevealed =
    type === 'withSelfie' && reverseLike.type === 'withSelfie';

  const revealExpiry = new Date();
  revealExpiry.setHours(revealExpiry.getHours() + 24);

  const matchRef = await addDoc(collection(db, 'matches'), {
    users: [fromUid, toUid].sort(),
    userA: fromUid, userB: toUid,
    selfieA: type === 'withSelfie' ? (selfieURL || null) : null,
    selfieB: reverseLike.type === 'withSelfie' ? (reverseLike.selfieURL || null) : null,
    selfiesRevealed,
    selfieRevealExpiresAt: selfiesRevealed ? revealExpiry.toISOString() : null,
    createdAt: serverTimestamp(),
    lastMessageAt: null,
    unreadCount: { [fromUid]: 0, [toUid]: 1 },
  });

  const matchSnap = await getDoc(matchRef);
  const match = { id: matchRef.id, ...matchSnap.data() } as Match;

  // Récupère le prénom de l'expéditeur pour la notification
  const fromSnap = await getDoc(doc(db, 'users', fromUid));
  const fromName = fromSnap.data()?.firstName || 'Quelqu\'un';

  // Notifie le match
  await notifyNewMatch(toUid, fromName, matchRef.id);

  // Si selfies révélés, notifie les deux
  if (selfiesRevealed) {
    const toSnap = await getDoc(doc(db, 'users', toUid));
    const toName = toSnap.data()?.firstName || 'Quelqu\'un';
    await notifySelfieRevealed(toUid, fromName, matchRef.id);
    await notifySelfieRevealed(fromUid, toName, matchRef.id);
  }

  return match;
};

export const skipProfile = async (fromUid: string, toUid: string): Promise<void> => {
  await setDoc(doc(db, 'skips', `${fromUid}_${toUid}_skip`), {
    fromUid, toUid, createdAt: serverTimestamp(),
  });
};

export const getSeenUids = async (uid: string): Promise<string[]> => {
  const seenUids: string[] = [];

  const [likesSnap, skipsSnap] = await Promise.all([
    getDocs(query(collection(db, 'likes'), where('fromUid', '==', uid))),
    getDocs(query(collection(db, 'skips'), where('fromUid', '==', uid))),
  ]);

  likesSnap.forEach((d) => seenUids.push(d.data().toUid));
  skipsSnap.forEach((d) => seenUids.push(d.data().toUid));

  return [...new Set(seenUids)];
};

export const isSelfieStillValid = (expiresAt: string): boolean => {
  if (!expiresAt) return false;
  return new Date(expiresAt) > new Date();
};
