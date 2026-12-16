const config = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID
};
export const firebaseConfigured = Boolean(config.apiKey && config.authDomain && config.projectId && config.appId);
let cache = null;
export async function getFirebase() {
  if (!firebaseConfigured) return null;
  if (cache) return cache;
  const [{ initializeApp }, firestore, auth] = await Promise.all([
    import('firebase/app'), import('firebase/firestore'), import('firebase/auth')
  ]);
  const app = initializeApp(config);
  cache = { app, db: firestore.getFirestore(app), auth: auth.getAuth(app), firestore, authMod: auth };
  return cache;
}
