// src/services/subscription.service.ts

import {
  doc, updateDoc, getDoc, serverTimestamp,
  increment, setDoc, collection, query, where,
  getDocs, orderBy, limit,
} from 'firebase/firestore';
import { db } from '../config/firebase';
import { SubscriptionTier, UserProfile, SUBSCRIPTION_LIMITS } from '../types';

export const activateSubscription = async (
  uid: string, tier: SubscriptionTier, durationDays = 30
): Promise<void> => {
  const endDate = new Date();
  endDate.setDate(endDate.getDate() + durationDays);
  const now = new Date();
  const nextMonday = new Date(now);
  nextMonday.setDate(now.getDate() + ((8 - now.getDay()) % 7 || 7));
  nextMonday.setHours(0, 0, 0, 0);

  await updateDoc(doc(db, 'users', uid), {
    'subscription.tier': tier,
    'subscription.isActive': true,
    'subscription.startDate': now.toISOString(),
    'subscription.endDate': endDate.toISOString(),
    'subscription.weeklyRevealCount': 0,
    'subscription.weeklyRevealReset': nextMonday.toISOString(),
    'subscription.dailyProfileViews': 0,
    'subscription.dailyViewsReset': now.toISOString(),
  });
};

export const canViewProfile = async (uid: string): Promise<boolean> => {
  const snap = await getDoc(doc(db, 'users', uid));
  if (!snap.exists()) return false;
  const user = snap.data() as UserProfile;
  const sub = user.subscription;
  if (sub.tier !== 'free') return true;

  const today = new Date().toDateString();
  const resetDate = new Date(sub.dailyViewsReset).toDateString();
  if (today !== resetDate) {
    await updateDoc(doc(db, 'users', uid), {
      'subscription.dailyProfileViews': 0,
      'subscription.dailyViewsReset': new Date().toISOString(),
    });
    return true;
  }
  return sub.dailyProfileViews < SUBSCRIPTION_LIMITS.free.dailyProfileViews;
};

export const incrementProfileViewCount = async (uid: string): Promise<void> => {
  await updateDoc(doc(db, 'users', uid), {
    'subscription.dailyProfileViews': increment(1),
  });
};

export const canUseReveal = async (uid: string): Promise<boolean> => {
  const snap = await getDoc(doc(db, 'users', uid));
  if (!snap.exists()) return false;
  const user = snap.data() as UserProfile;
  const sub = user.subscription;
  if (sub.tier === 'free') return false;
  if (sub.tier === 'premium_plus') return true;

  const now = new Date();
  const resetDate = new Date(sub.weeklyRevealReset);
  if (now >= resetDate) {
    const nextMonday = new Date(now);
    nextMonday.setDate(now.getDate() + ((8 - now.getDay()) % 7 || 7));
    nextMonday.setHours(0, 0, 0, 0);
    await updateDoc(doc(db, 'users', uid), {
      'subscription.weeklyRevealCount': 0,
      'subscription.weeklyRevealReset': nextMonday.toISOString(),
    });
    return true;
  }
  return sub.weeklyRevealCount < 6;
};

export const useReveal = async (uid: string): Promise<void> => {
  await updateDoc(doc(db, 'users', uid), {
    'subscription.weeklyRevealCount': increment(1),
  });
};

export const activateBoost = async (uid: string): Promise<void> => {
  const boostExpiry = new Date();
  boostExpiry.setMinutes(boostExpiry.getMinutes() + 30);
  await updateDoc(doc(db, 'users', uid), {
    boostActiveUntil: boostExpiry.toISOString(),
    boostScore: 1000,
  });
};

export const recordProfileView = async (
  viewerUid: string, viewedUid: string
): Promise<void> => {
  if (viewerUid === viewedUid) return;
  const viewId = `${viewerUid}_${viewedUid}_${new Date().toDateString().replace(/ /g, '_')}`;
  await setDoc(doc(db, 'profileViews', viewId), {
    viewerUid, viewedUid, createdAt: serverTimestamp(),
  }, { merge: true });
};

export const getWhoViewedMe = async (uid: string): Promise<string[]> => {
  const q = query(
    collection(db, 'profileViews'),
    where('viewedUid', '==', uid),
    orderBy('createdAt', 'desc'),
    limit(50)
  );
  const snap = await getDocs(q);
  return [...new Set(snap.docs.map((d) => d.data().viewerUid as string))].filter(v => v !== uid);
};
