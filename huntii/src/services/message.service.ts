// src/services/message.service.ts

import {
  collection,
  query,
  orderBy,
  onSnapshot,
  addDoc,
  serverTimestamp,
  updateDoc,
  doc,
  arrayUnion,
} from 'firebase/firestore';
import { db } from '../config/firebase';
import { Message, MessageType } from '../types';

// ─────────────────────────────────────────
// ÉCOUTER LES MESSAGES D'UN MATCH
// ─────────────────────────────────────────
export const subscribeToMessages = (
  matchId: string,
  callback: (messages: Message[]) => void
) => {
  const q = query(
    collection(db, 'matches', matchId, 'messages'),
    orderBy('createdAt', 'asc')
  );

  return onSnapshot(q, (snap) => {
    const messages: Message[] = [];
    snap.forEach((d) => messages.push({ id: d.id, ...d.data() } as Message));
    callback(messages);
  });
};

// ─────────────────────────────────────────
// ENVOYER UN MESSAGE TEXTE
// ─────────────────────────────────────────
export const sendTextMessage = async (
  matchId: string,
  senderUid: string,
  text: string
): Promise<void> => {
  await addDoc(collection(db, 'matches', matchId, 'messages'), {
    matchId,
    senderUid,
    type: 'text' as MessageType,
    text,
    createdAt: serverTimestamp(),
    readBy: [senderUid],
  });

  // Met à jour le dernier message du match
  await updateDoc(doc(db, 'matches', matchId), {
    lastMessageAt: serverTimestamp(),
  });
};

// ─────────────────────────────────────────
// ENVOYER UN MÉDIA (image ou vidéo)
// ─────────────────────────────────────────
export const sendMediaMessage = async (
  matchId: string,
  senderUid: string,
  mediaURL: string,
  type: 'image' | 'video',
  mediaThumbnail?: string
): Promise<void> => {
  await addDoc(collection(db, 'matches', matchId, 'messages'), {
    matchId,
    senderUid,
    type,
    mediaURL,
    mediaThumbnail: mediaThumbnail || null,
    createdAt: serverTimestamp(),
    readBy: [senderUid],
  });

  await updateDoc(doc(db, 'matches', matchId), {
    lastMessageAt: serverTimestamp(),
  });
};

// ─────────────────────────────────────────
// MARQUER LES MESSAGES COMME LUS
// ─────────────────────────────────────────
export const markMessagesAsRead = async (
  matchId: string,
  uid: string,
  messageIds: string[]
): Promise<void> => {
  const updates = messageIds.map((id) =>
    updateDoc(doc(db, 'matches', matchId, 'messages', id), {
      readBy: arrayUnion(uid),
    })
  );
  await Promise.all(updates);
};
