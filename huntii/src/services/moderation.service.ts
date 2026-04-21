// src/services/moderation.service.ts

import {
  doc, setDoc, updateDoc, serverTimestamp,
  deleteDoc, collection, query, where, getDocs, increment, getDoc
} from 'firebase/firestore';
import { db } from '../config/firebase';
import { ReportReason } from '../types';

const AUTO_SUSPEND_THRESHOLD = 3;

export const reportUser = async (
  reporterUid: string,
  reportedUid: string,
  reason: ReportReason,
  details?: string
): Promise<{ autoSuspended: boolean }> => {
  const reportId = `${reporterUid}_${reportedUid}_${Date.now()}`;
  const userRef = doc(db, 'users', reportedUid);

  await updateDoc(userRef, { reportCount: increment(1) });
  const userSnap = await getDoc(userRef);
  const reportCount = userSnap.data()?.reportCount || 0;
  const autoSuspended = reportCount >= AUTO_SUSPEND_THRESHOLD;

  if (autoSuspended) {
    await updateDoc(userRef, { isSuspended: true, suspensionCount: increment(1) });
  }

  await setDoc(doc(db, 'reports', reportId), {
    id: reportId, reporterUid, reportedUid, reason,
    details: details || '', createdAt: serverTimestamp(),
    status: 'pending', autoSuspended,
  });

  return { autoSuspended };
};

export const blockUser = async (blockerUid: string, blockedUid: string): Promise<void> => {
  const blockId = `${blockerUid}_${blockedUid}`;
  await setDoc(doc(db, 'blocks', blockId), {
    id: blockId, blockerUid, blockedUid, createdAt: serverTimestamp(),
  });
};

export const unblockUser = async (blockerUid: string, blockedUid: string): Promise<void> => {
  await deleteDoc(doc(db, 'blocks', `${blockerUid}_${blockedUid}`));
};

export const getBlockedUids = async (uid: string): Promise<string[]> => {
  const q = query(collection(db, 'blocks'), where('blockerUid', '==', uid));
  const snap = await getDocs(q);
  return snap.docs.map((d) => d.data().blockedUid);
};

export const deleteUserData = async (uid: string): Promise<void> => {
  await updateDoc(doc(db, 'users', uid), {
    deletionRequested: true,
    deletionRequestedAt: serverTimestamp(),
    'settings.showMe': false,
  });
};

export const requestDataExport = async (uid: string): Promise<void> => {
  await updateDoc(doc(db, 'users', uid), {
    dataExportRequested: true,
    dataExportRequestedAt: serverTimestamp(),
  });
};
