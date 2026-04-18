import {initializeApp} from 'firebase/app';
import {connectAuthEmulator, getAuth} from 'firebase/auth';
import {connectFirestoreEmulator, getFirestore} from 'firebase/firestore';

// Configuration is generated from your Firebase project details.
import firebaseConfig from '../firebase-applet-config.json';

const app = initializeApp(firebaseConfig);

const hasCustomFirestoreDatabaseId =
  typeof firebaseConfig.firestoreDatabaseId === 'string' &&
  firebaseConfig.firestoreDatabaseId.length > 0 &&
  firebaseConfig.firestoreDatabaseId !== '(default)';

export const db = hasCustomFirestoreDatabaseId
  ? getFirestore(app, firebaseConfig.firestoreDatabaseId)
  : getFirestore(app);
export const auth = getAuth(app);

const useEmulators =
  import.meta.env.DEV && String(import.meta.env.VITE_USE_FIREBASE_EMULATORS).toLowerCase() === 'true';

if (useEmulators) {
  try {
    connectAuthEmulator(auth, 'http://127.0.0.1:9099', {disableWarnings: true});
  } catch (error) {
    if (!String(error?.message).includes('already been called')) {
      console.warn('Auth emulator connection warning:', error);
    }
  }

  try {
    connectFirestoreEmulator(db, '127.0.0.1', 8080);
  } catch (error) {
    if (!String(error?.message).includes('already been called')) {
      console.warn('Firestore emulator connection warning:', error);
    }
  }
}
