import {
  doc,
  getDoc,
  getFirestore,
  serverTimestamp,
  setDoc,
  type DocumentData,
} from "firebase/firestore";

import { getFirebaseApp } from "./app";

export interface CloudProgress {
  lessonProgress: Record<string, "not_started" | "in_progress" | "completed">;
  xpPoints: number;
  currentStreak: number;
  lastActive: string | null;
  practiceMinutes: number;
  taskChecklists: Record<string, boolean[]>;
  notes: Record<string, string>;
  updatedAt?: unknown;
}

export function getFirestoreProgressDb() {
  return getFirestore(getFirebaseApp());
}

export async function loadFirebaseProgress(
  uid: string,
): Promise<CloudProgress | null> {
  const snapshot = await getDoc(
    doc(getFirestoreProgressDb(), "users", uid, "progress", "current"),
  );
  if (!snapshot.exists()) return null;
  return snapshot.data() as DocumentData as CloudProgress;
}

export async function saveFirebaseProgress(
  uid: string,
  progress: Omit<CloudProgress, "updatedAt">,
): Promise<void> {
  await setDoc(
    doc(getFirestoreProgressDb(), "users", uid, "progress", "current"),
    { ...progress, updatedAt: serverTimestamp() },
    { merge: true },
  );
}
