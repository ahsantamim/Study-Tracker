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
  orderBy,
} from "firebase/firestore";
import { db } from "@/lib/firebase/config";
import { Branch } from "@/lib/types/syllabus";

interface BranchState {
  branches: Branch[];
  loading: boolean;
  setBranches: (branches: Branch[]) => void;
  setLoading: (loading: boolean) => void;
  addBranch: (
    userId: string,
    branch: Omit<Branch, "createdAt" | "updatedAt">
  ) => Promise<void>;
  updateBranch: (
    userId: string,
    branchId: string,
    updates: Partial<Branch>
  ) => Promise<void>;
  deleteBranch: (userId: string, branchId: string) => Promise<void>;
  loadBranches: (userId: string) => Promise<void>;
  getBranch: (userId: string, branchId: string) => Promise<Branch | null>;
}

export const useBranchStore = create<BranchState>((set, get) => ({
  branches: [],
  loading: false,

  setBranches: (branches) => set({ branches }),
  setLoading: (loading) => set({ loading }),

  addBranch: async (userId, branchData) => {
    try {
      if (!db) {
        throw new Error(
          "Firebase Firestore is not initialized. Please check your Firebase configuration."
        );
      }

      if (!userId) {
        throw new Error("User ID is missing. Please sign in.");
      }

      // Remove undefined fields - Firestore doesn't accept undefined values
      const branchDataClean: any = {
        id: branchData.id,
        name: branchData.name,
        createdAt: Date.now(),
        updatedAt: Date.now(),
      };

      // Only include description if it exists and is not empty
      if (branchData.description && branchData.description.trim()) {
        branchDataClean.description = branchData.description.trim();
      }

      const branchRef = doc(
        db,
        "users",
        userId,
        "branches",
        branchDataClean.id
      );
      await setDoc(branchRef, branchDataClean);

      const branch: Branch = branchDataClean as Branch;

      set((state) => ({
        branches: [...state.branches, branch].sort(
          (a, b) => a.createdAt - b.createdAt
        ),
      }));
    } catch (error: any) {
      console.error("Error adding branch:", error);
      console.error("Error details:", {
        message: error?.message,
        code: error?.code,
        userId,
        branchData,
      });
      throw error;
    }
  },

  updateBranch: async (userId, branchId, updates) => {
    try {
      if (!db) {
        throw new Error("Firebase Firestore is not initialized");
      }
      const branchRef = doc(db, "users", userId, "branches", branchId);
      await updateDoc(branchRef, {
        ...updates,
        updatedAt: Date.now(),
      });

      set((state) => ({
        branches: state.branches.map((b) =>
          b.id === branchId ? { ...b, ...updates, updatedAt: Date.now() } : b
        ),
      }));
    } catch (error) {
      console.error("Error updating branch:", error);
      throw error;
    }
  },

  deleteBranch: async (userId, branchId) => {
    try {
      if (!db) {
        throw new Error("Firebase Firestore is not initialized");
      }
      const branchRef = doc(db, "users", userId, "branches", branchId);
      await deleteDoc(branchRef);

      set((state) => ({
        branches: state.branches.filter((b) => b.id !== branchId),
      }));
    } catch (error) {
      console.error("Error deleting branch:", error);
      throw error;
    }
  },

  loadBranches: async (userId) => {
    set({ loading: true });
    try {
      if (!db) {
        throw new Error("Firebase Firestore is not initialized");
      }
      const branchesRef = collection(db, "users", userId, "branches");
      const q = query(branchesRef, orderBy("createdAt", "asc"));
      const snapshot = await getDocs(q);

      const branches: Branch[] = [];
      snapshot.forEach((doc) => {
        branches.push(doc.data() as Branch);
      });

      set({ branches, loading: false });
    } catch (error) {
      console.error("Error loading branches:", error);
      set({ loading: false });
      throw error;
    }
  },

  getBranch: async (userId, branchId) => {
    try {
      if (!db) {
        throw new Error("Firebase Firestore is not initialized");
      }
      const branchRef = doc(db, "users", userId, "branches", branchId);
      const branchSnap = await getDoc(branchRef);

      if (branchSnap.exists()) {
        return branchSnap.data() as Branch;
      }
      return null;
    } catch (error) {
      console.error("Error getting branch:", error);
      return null;
    }
  },
}));
