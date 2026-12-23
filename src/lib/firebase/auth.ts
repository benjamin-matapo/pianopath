import {
  createUserWithEmailAndPassword,
  getAuth,
  GoogleAuthProvider,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  updateProfile,
  onAuthStateChanged,
  type User,
  type Auth,
} from "firebase/auth";

import { getFirebaseApp } from "./app";

export function getFirebaseAuth(): Auth {
  if (!process.env.NEXT_PUBLIC_FIREBASE_API_KEY) {
    throw new Error(
      "Firebase Authentication is not configured. Set NEXT_PUBLIC_FIREBASE_* variables.",
    );
  }
  return getAuth(getFirebaseApp());
}

export async function signInWithEmail(email: string, password: string) {
  return signInWithEmailAndPassword(getFirebaseAuth(), email, password);
}

export async function signUpWithEmail(email: string, password: string, displayName: string) {
  const credential = await createUserWithEmailAndPassword(
    getFirebaseAuth(),
    email,
    password,
  );
  if (displayName.trim()) {
    await updateProfile(credential.user, { displayName: displayName.trim() });
  }
  return credential;
}

export async function signInWithGoogle() {
  const provider = new GoogleAuthProvider();
  provider.setCustomParameters({ prompt: "select_account" });
  return signInWithPopup(getFirebaseAuth(), provider);
}

export async function signOutFirebase() {
  await signOut(getFirebaseAuth());
}

export function observeFirebaseAuth(
  callback: (user: User | null) => void,
): () => void {
  if (!process.env.NEXT_PUBLIC_FIREBASE_API_KEY) {
    callback(null);
    return () => undefined;
  }
  return onAuthStateChanged(getFirebaseAuth(), callback);
}
