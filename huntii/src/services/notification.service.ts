// src/services/notification.service.ts

import * as ExpoNotifications from 'expo-notifications';
import {
  collection, addDoc, serverTimestamp,
  query, where, onSnapshot, updateDoc, doc,
  getDocs, orderBy,
} from 'firebase/firestore';
import { db } from '../config/firebase';
import { AppNotification, NotifType } from '../types';

ExpoNotifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: true,
  }),
});

export const requestPushPermission = async (): Promise<string | null> => {
  const { status: existing } = await ExpoNotifications.getPermissionsAsync();
  let finalStatus = existing;
  if (existing !== 'granted') {
    const { status } = await ExpoNotifications.requestPermissionsAsync();
    finalStatus = status;
  }
  if (finalStatus !== 'granted') return null;
  const token = await ExpoNotifications.getExpoPushTokenAsync();
  return token.data;
};

export const createNotification = async (
  uid: string, type: NotifType, title: string, body: string,
  data?: Record<string, string>
): Promise<void> => {
  await addDoc(collection(db, 'notifications'), {
    uid, type, title, body, data: data || {}, read: false, createdAt: serverTimestamp(),
  });
};

export const notifyNewLike = async (toUid: string) =>
  createNotification(toUid, 'new_like', '💘 Quelqu\'un s\'intéresse à toi', 'Une personne a liké ton profil. Découvre qui !');

export const notifyNewMatch = async (toUid: string, matcherName: string, matchId: string) =>
  createNotification(toUid, 'new_match', '🎉 Nouveau match !', `Toi et ${matcherName} vous vous êtes likés !`, { matchId });

export const notifyNewMessage = async (toUid: string, senderName: string, matchId: string) =>
  createNotification(toUid, 'new_message', `💬 Message de ${senderName}`, 'Tu as reçu un nouveau message.', { matchId });

export const notifySelfieRevealed = async (toUid: string, revealerName: string, matchId: string) =>
  createNotification(toUid, 'selfie_revealed', '✨ Ton selfie a été révélé !', `${revealerName} et toi avez échangé vos selfies. Ils expirent dans 24h !`, { matchId });

export const notifySelfieExpiring = async (toUid: string, matchId: string) =>
  createNotification(toUid, 'selfie_expiring', '⏳ Tes selfies expirent bientôt', 'Les selfies disparaissent dans 2h. Va les voir !', { matchId });

export const notifyInactiveReminder = async (toUid: string) =>
  createNotification(toUid, 'inactive_reminder', '💞 Des matchs t\'attendent', 'Tu n\'es pas connecté(e) depuis 2 jours. Reviens voir !');

export const notifyProfileViewed = async (toUid: string) =>
  createNotification(toUid, 'profile_viewed', '👀 Quelqu\'un a consulté ton profil', 'Découvre qui avec HUNTII Premium.');

export const subscribeToNotifications = (
  uid: string, callback: (notifs: AppNotification[]) => void
) => {
  const q = query(
    collection(db, 'notifications'),
    where('uid', '==', uid),
    orderBy('createdAt', 'desc')
  );
  return onSnapshot(q, (snap) => {
    const notifs: AppNotification[] = [];
    snap.forEach((d) => notifs.push({ id: d.id, ...d.data() } as AppNotification));
    callback(notifs);
  });
};

export const markNotificationRead = async (notifId: string) =>
  updateDoc(doc(db, 'notifications', notifId), { read: true });

export const markAllNotificationsRead = async (uid: string) => {
  const q = query(collection(db, 'notifications'), where('uid', '==', uid), where('read', '==', false));
  const snap = await getDocs(q);
  await Promise.all(snap.docs.map((d) => updateDoc(d.ref, { read: true })));
};
