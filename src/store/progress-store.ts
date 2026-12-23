"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";

import {
  loadFirebaseProgress,
  saveFirebaseProgress,
  type CloudProgress,
} from "@/lib/firebase/firestore";

type ProgressStatus = "not_started" | "in_progress" | "completed";

interface ProgressState {
  lessonProgress: Record<string, ProgressStatus>;
  xpPoints: number;
  currentStreak: number;
  lastActive: string | null;
  practiceMinutes: number;
  taskChecklists: Record<string, boolean[]>;
  notes: Record<string, string>;
  completeLesson: (lessonSlug: string) => void;
  startLesson: (lessonSlug: string) => void;
  addXp: (points: number) => void;
  addPracticeMinutes: (minutes: number) => void;
  setTaskChecklist: (lessonSlug: string, completed: boolean[]) => void;
  setLessonNote: (lessonSlug: string, note: string) => void;
  linkGuestProgress: (uid: string) => Promise<void>;
  syncToFirebase: (uid: string) => Promise<void>;
  clearLocalProgress: () => void;
}

function mergeChecklist(
  local: boolean[],
  cloud: boolean[] | undefined,
): boolean[] {
  if (!cloud) return local;
  const length = Math.max(local.length, cloud.length);
  return Array.from({ length }, (_, index) => Boolean(local[index] || cloud[index]));
}

export const useProgressStore = create<ProgressState>()(
  persist(
    (set, get) => ({
      lessonProgress: {},
      xpPoints: 0,
      currentStreak: 0,
      lastActive: null,
      practiceMinutes: 0,
      taskChecklists: {},
      notes: {},

      completeLesson: (lessonSlug) =>
        set((state) => ({
          lessonProgress: { ...state.lessonProgress, [lessonSlug]: "completed" },
          xpPoints: state.xpPoints + 50,
          lastActive: new Date().toISOString(),
        })),

      startLesson: (lessonSlug) =>
        set((state) => ({
          lessonProgress: { ...state.lessonProgress, [lessonSlug]: "in_progress" },
          lastActive: new Date().toISOString(),
        })),

      addXp: (points) =>
        set((state) => ({ xpPoints: state.xpPoints + points })),

      addPracticeMinutes: (minutes) =>
        set((state) => ({
          practiceMinutes: state.practiceMinutes + Math.max(0, minutes),
          lastActive: new Date().toISOString(),
        })),

      setTaskChecklist: (lessonSlug, completed) =>
        set((state) => ({
          taskChecklists: {
            ...state.taskChecklists,
            [lessonSlug]: [...completed],
          },
          lastActive: new Date().toISOString(),
        })),

      setLessonNote: (lessonSlug, note) =>
        set((state) => ({
          notes: { ...state.notes, [lessonSlug]: note },
          lastActive: new Date().toISOString(),
        })),

      linkGuestProgress: async (uid) => {
        const local = get();
        try {
          const cloud = await loadFirebaseProgress(uid);
          if (!cloud) {
            await saveFirebaseProgress(uid, {
              lessonProgress: local.lessonProgress,
              xpPoints: local.xpPoints,
              currentStreak: local.currentStreak,
              lastActive: local.lastActive,
              practiceMinutes: local.practiceMinutes,
              taskChecklists: local.taskChecklists,
              notes: local.notes,
            });
            return;
          }

          const lessonProgress: Record<string, ProgressStatus> = {
            ...cloud.lessonProgress,
            ...local.lessonProgress,
          };
          for (const [slug, status] of Object.entries(cloud.lessonProgress)) {
            const localStatus = local.lessonProgress[slug];
            if (
              status === "completed" ||
              localStatus === "completed"
            ) {
              lessonProgress[slug] = "completed";
            } else if (status === "in_progress" || localStatus === "in_progress") {
              lessonProgress[slug] = "in_progress";
            }
          }

          const taskChecklists: Record<string, boolean[]> = {
            ...cloud.taskChecklists,
          };
          for (const [slug, localChecklist] of Object.entries(local.taskChecklists)) {
            taskChecklists[slug] = mergeChecklist(
              localChecklist,
              cloud.taskChecklists?.[slug],
            );
          }

          const merged: CloudProgress = {
            lessonProgress,
            xpPoints: Math.max(local.xpPoints, cloud.xpPoints),
            currentStreak: Math.max(local.currentStreak, cloud.currentStreak),
            lastActive: local.lastActive ?? cloud.lastActive,
            practiceMinutes: Math.max(local.practiceMinutes, cloud.practiceMinutes),
            taskChecklists,
            notes: { ...cloud.notes, ...local.notes },
          };

          set({
            lessonProgress: merged.lessonProgress,
            xpPoints: merged.xpPoints,
            currentStreak: merged.currentStreak,
            lastActive: merged.lastActive,
            practiceMinutes: merged.practiceMinutes,
            taskChecklists: merged.taskChecklists,
            notes: merged.notes,
          });

          await saveFirebaseProgress(uid, merged);
        } catch {
          // local progress remains available if Firebase is unavailable.
        }
      },

      syncToFirebase: async (uid) => {
        const state = get();
        await saveFirebaseProgress(uid, {
          lessonProgress: state.lessonProgress,
          xpPoints: state.xpPoints,
          currentStreak: state.currentStreak,
          lastActive: state.lastActive,
          practiceMinutes: state.practiceMinutes,
          taskChecklists: state.taskChecklists,
          notes: state.notes,
        });
      },

      clearLocalProgress: () =>
        set({
          lessonProgress: {},
          xpPoints: 0,
          currentStreak: 0,
          lastActive: null,
          practiceMinutes: 0,
          taskChecklists: {},
          notes: {},
        }),
    }),
    { name: "pianopath-progress" },
  ),
);
