import { initializeApp, getApps, getApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import { getStorage } from 'firebase/storage';

const firebaseConfig = {
  apiKey: 'AIzaSyB_qYFeQdg_KcHoeY6suj66ZRFnNP2So_M',
  authDomain: 'huntii.firebaseapp.com',
  projectId: 'huntii',
  storageBucket: 'huntii.firebasestorage.app',
  messagingSenderId: '1091218785415',
  appId: '1:1091218785415:web:5a64aecab726a58d79a422',
};

const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApp();

export const auth = getAuth(app);
export const db = getFirestore(app);
export const storage = getStorage(app);

export default app;
