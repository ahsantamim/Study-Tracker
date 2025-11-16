import { create } from "zustand";
import {
  collection,
  doc,
  getDoc,
  setDoc,
  updateDoc,
  deleteDoc,
  getDocs,
  query,
  where,
  orderBy,
} from "firebase/firestore";
import { db } from "@/lib/firebase/config";
import { Module } from "@/lib/types/syllabus";
import { useModuleItemStore } from "./module-item-store";

interface ModuleState {
  modules: Module[];
  loading: boolean;
  setModules: (modules: Module[]) => void;
  setLoading: (loading: boolean) => void;
  addModule: (
    userId: string,
    module: Omit<Module, "progress" | "createdAt" | "updatedAt">
  ) => Promise<void>;
  updateModule: (
    userId: string,
    moduleId: string,
    updates: Partial<Module>
  ) => Promise<void>;
  deleteModule: (userId: string, moduleId: string) => Promise<void>;
  loadModules: (userId: string, branchId?: string) => Promise<void>;
  getModule: (userId: string, moduleId: string) => Promise<Module | null>;
  getModulesByBranch: (branchId: string) => Module[];
  calculateModuleProgress: (
    userId: string,
    moduleId: string
  ) => Promise<number>;
}

export const useModuleStore = create<ModuleState>((set, get) => ({
  modules: [],
  loading: false,

  setModules: (modules) => set({ modules }),
  setLoading: (loading) => set({ loading }),

  addModule: async (userId, moduleData) => {
    try {
      if (!db) {
        throw new Error("Firebase Firestore is not initialized.");
      }

      if (!userId) {
        throw new Error("User ID is missing. Please sign in.");
      }

      // Remove undefined fields - Firestore doesn't accept undefined values
      const moduleDataClean: any = {
        id: moduleData.id,
        branchId: moduleData.branchId,
        title: moduleData.title,
        startDate: moduleData.startDate,
        progress: 0,
        createdAt: Date.now(),
        updatedAt: Date.now(),
      };

      // Only include description if it exists and is not empty
      if (moduleData.description && moduleData.description.trim()) {
        moduleDataClean.description = moduleData.description.trim();
      }

      // Only include endDate if it exists
      if (moduleData.endDate) {
        moduleDataClean.endDate = moduleData.endDate;
      }

      const moduleRef = doc(db, "users", userId, "modules", moduleDataClean.id);
      await setDoc(moduleRef, moduleDataClean);

      const newModule: Module = moduleDataClean as Module;

      set((state) => ({
        modules: [...state.modules, newModule],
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
      const moduleRef = doc(db, "users", userId, "modules", moduleId);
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
      const moduleRef = doc(db, "users", userId, "modules", moduleId);
      await deleteDoc(moduleRef);

      set((state) => ({
        modules: state.modules.filter((m) => m.id !== moduleId),
      }));
    } catch (error) {
      console.error("Error deleting module:", error);
      throw error;
    }
  },

  loadModules: async (userId, branchId) => {
    set({ loading: true });
    try {
      if (!db) {
        throw new Error("Firebase Firestore is not initialized");
      }
      const modulesRef = collection(db, "users", userId, "modules");
      let q;

      if (branchId) {
        // Filter by branchId only (sort client-side to avoid index requirement)
        q = query(modulesRef, where("branchId", "==", branchId));
      } else {
        // Load all modules ordered by createdAt
        q = query(modulesRef, orderBy("createdAt", "asc"));
      }

      const snapshot = await getDocs(q);

      const modules: Module[] = [];
      snapshot.forEach((doc) => {
        modules.push(doc.data() as Module);
      });

      // Sort client-side by createdAt if we filtered by branchId
      if (branchId) {
        modules.sort((a, b) => a.createdAt - b.createdAt);
      }

      set({ modules, loading: false });
    } catch (error) {
      console.error("Error loading modules:", error);
      set({ loading: false });
      throw error;
    }
  },

  getModule: async (userId, moduleId) => {
    try {
      if (!db) {
        throw new Error("Firebase Firestore is not initialized");
      }
      const moduleRef = doc(db, "users", userId, "modules", moduleId);
      const moduleSnap = await getDoc(moduleRef);

      if (moduleSnap.exists()) {
        return moduleSnap.data() as Module;
      }
      return null;
    } catch (error) {
      console.error("Error getting module:", error);
      return null;
    }
  },

  getModulesByBranch: (branchId) => {
    const { modules } = get();
    return modules.filter((m) => m.branchId === branchId);
  },

  calculateModuleProgress: async (userId, moduleId) => {
    try {
      // Load module items to calculate progress
      const { descriptionPoints, problemItems } = await useModuleItemStore
        .getState()
        .loadModuleItems(userId, moduleId);

      const totalItems = descriptionPoints.length + problemItems.length;
      if (totalItems === 0) return 0;

      const completedItems =
        descriptionPoints.filter((item) => item.completed).length +
        problemItems.filter((item) => item.completed).length;

      const progress = Math.round((completedItems / totalItems) * 100);

      // Update module progress
      await get().updateModule(userId, moduleId, { progress });

      return progress;
    } catch (error) {
      console.error("Error calculating module progress:", error);
      return 0;
    }
  },
}));
