import { create } from "zustand";
import {
  collection,
  doc,
  getDoc,
  setDoc,
  updateDoc,
  deleteDoc,
  query,
  where,
  getDocs,
} from "firebase/firestore";
import { db } from "@/lib/firebase/config";

export interface Subtopic {
  id: string;
  name: string;
  completed: boolean;
  completedAt?: number;
}

export interface Topic {
  id: string;
  name: string;
  completed: boolean;
  completedAt?: number;
  subtopics: Subtopic[];
  notes?: string;
}

export interface Module {
  id: string;
  name: string;
  topics: Topic[];
  createdAt: number;
  updatedAt: number;
}

interface SyllabusState {
  modules: Module[];
  loading: boolean;
  setModules: (modules: Module[]) => void;
  setLoading: (loading: boolean) => void;
  addModule: (userId: string, module: Module) => Promise<void>;
  updateModule: (
    userId: string,
    moduleId: string,
    updates: Partial<Module>
  ) => Promise<void>;
  deleteModule: (userId: string, moduleId: string) => Promise<void>;
  toggleTopic: (
    userId: string,
    moduleId: string,
    topicId: string
  ) => Promise<void>;
  toggleSubtopic: (
    userId: string,
    moduleId: string,
    topicId: string,
    subtopicId: string
  ) => Promise<void>;
  loadModules: (userId: string) => Promise<void>;
  calculateModuleProgress: (module: Module) => number;
  calculateTotalProgress: () => number;
}

export const useSyllabusStore = create<SyllabusState>((set, get) => ({
  modules: [],
  loading: false,

  setModules: (modules) => set({ modules }),
  setLoading: (loading) => set({ loading }),

  addModule: async (userId, module) => {
    try {
      if (!db) {
        throw new Error("Firebase Firestore is not initialized");
      }
      const moduleRef = doc(db, "users", userId, "syllabus", module.id);
      await setDoc(moduleRef, module);

      set((state) => ({
        modules: [...state.modules, module],
      }));
    } catch (error) {
      console.error("Error adding module:", error);
      throw error;
    }
  },

  updateModule: async (userId, moduleId, updates) => {
    try {
      if (!db) {
        throw new Error("Firebase Firestore is not initialized");
      }
      const moduleRef = doc(db, "users", userId, "syllabus", moduleId);
      await updateDoc(moduleRef, {
        ...updates,
        updatedAt: Date.now(),
      });

      set((state) => ({
        modules: state.modules.map((m) =>
          m.id === moduleId ? { ...m, ...updates, updatedAt: Date.now() } : m
        ),
      }));
    } catch (error) {
      console.error("Error updating module:", error);
      throw error;
    }
  },

  deleteModule: async (userId, moduleId) => {
    try {
      if (!db) {
        throw new Error("Firebase Firestore is not initialized");
      }
      const moduleRef = doc(db, "users", userId, "syllabus", moduleId);
      await deleteDoc(moduleRef);

      set((state) => ({
        modules: state.modules.filter((m) => m.id !== moduleId),
      }));
    } catch (error) {
      console.error("Error deleting module:", error);
      throw error;
    }
  },

  toggleTopic: async (userId, moduleId, topicId) => {
    try {
      const state = get();
      const foundModule = state.modules.find((m) => m.id === moduleId);
      if (!foundModule) return;

      const topic = foundModule.topics.find((t) => t.id === topicId);
      if (!topic) return;

      const updated = !topic.completed;
      const updatedTopics = foundModule.topics.map((t) =>
        t.id === topicId
          ? {
              ...t,
              completed: updated,
              completedAt: updated ? Date.now() : undefined,
              subtopics: t.subtopics.map((st) => ({
                ...st,
                completed: updated,
                completedAt: updated ? Date.now() : undefined,
              })),
            }
          : t
      );

      await get().updateModule(userId, moduleId, { topics: updatedTopics });
    } catch (error) {
      console.error("Error toggling topic:", error);
      throw error;
    }
  },

  toggleSubtopic: async (userId, moduleId, topicId, subtopicId) => {
    try {
      const state = get();
      const foundModule = state.modules.find((m) => m.id === moduleId);
      if (!foundModule) return;

      const topic = foundModule.topics.find((t) => t.id === topicId);
      if (!topic) return;

      const updatedTopics = foundModule.topics.map((t) =>
        t.id === topicId
          ? {
              ...t,
              subtopics: t.subtopics.map((st) =>
                st.id === subtopicId
                  ? {
                      ...st,
                      completed: !st.completed,
                      completedAt: !st.completed ? Date.now() : undefined,
                    }
                  : st
              ),
              completed: t.subtopics.every((st) =>
                st.id === subtopicId ? !st.completed : st.completed
              ),
            }
          : t
      );

      await get().updateModule(userId, moduleId, { topics: updatedTopics });
    } catch (error) {
      console.error("Error toggling subtopic:", error);
      throw error;
    }
  },

  loadModules: async (userId) => {
    set({ loading: true });
    try {
      if (!db) {
        throw new Error("Firebase Firestore is not initialized");
      }
      const syllabusRef = collection(db, "users", userId, "syllabus");
      const snapshot = await getDocs(syllabusRef);

      const modules: Module[] = [];
      snapshot.forEach((doc) => {
        modules.push(doc.data() as Module);
      });

      // Sort by createdAt
      modules.sort((a, b) => a.createdAt - b.createdAt);

      set({ modules, loading: false });
    } catch (error) {
      console.error("Error loading modules:", error);
      set({ loading: false });
      throw error;
    }
  },

  calculateModuleProgress: (module) => {
    if (!module.topics.length) return 0;

    const totalTopics = module.topics.length;
    const completedTopics = module.topics.filter((t) => t.completed).length;
    return Math.round((completedTopics / totalTopics) * 100);
  },

  calculateTotalProgress: () => {
    const { modules, calculateModuleProgress } = get();
    if (!modules.length) return 0;

    const totalProgress = modules.reduce(
      (sum, module) => sum + calculateModuleProgress(module),
      0
    );
    return Math.round(totalProgress / modules.length);
  },
}));
