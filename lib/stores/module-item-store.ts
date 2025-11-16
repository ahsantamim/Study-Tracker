import { create } from "zustand";
import {
  collection,
  doc,
  getDoc,
  setDoc,
  updateDoc,
  deleteDoc,
  deleteField,
  getDocs,
  query,
  where,
  orderBy,
} from "firebase/firestore";
import { db } from "@/lib/firebase/config";
import { DescriptionPoint, ProblemItem } from "@/lib/types/syllabus";
import { useModuleStore } from "./module-store";

interface ModuleItemState {
  descriptionPoints: Record<string, DescriptionPoint[]>; // moduleId -> items
  problemItems: Record<string, ProblemItem[]>; // moduleId -> items
  loading: boolean;

  // Description Points
  addDescriptionPoint: (
    userId: string,
    moduleId: string,
    item: Omit<DescriptionPoint, "id" | "createdAt">
  ) => Promise<void>;
  updateDescriptionPoint: (
    userId: string,
    moduleId: string,
    itemId: string,
    updates: Partial<DescriptionPoint>
  ) => Promise<void>;
  deleteDescriptionPoint: (
    userId: string,
    moduleId: string,
    itemId: string
  ) => Promise<void>;
  toggleDescriptionPoint: (
    userId: string,
    moduleId: string,
    itemId: string
  ) => Promise<void>;

  // Problem Items
  addProblemItem: (
    userId: string,
    moduleId: string,
    item: Omit<ProblemItem, "id" | "createdAt">
  ) => Promise<void>;
  updateProblemItem: (
    userId: string,
    moduleId: string,
    itemId: string,
    updates: Partial<ProblemItem>
  ) => Promise<void>;
  deleteProblemItem: (
    userId: string,
    moduleId: string,
    itemId: string
  ) => Promise<void>;
  toggleProblemItem: (
    userId: string,
    moduleId: string,
    itemId: string
  ) => Promise<void>;

  // Loading
  loadModuleItems: (
    userId: string,
    moduleId: string
  ) => Promise<{
    descriptionPoints: DescriptionPoint[];
    problemItems: ProblemItem[];
  }>;
  getDescriptionPoints: (moduleId: string) => DescriptionPoint[];
  getProblemItems: (moduleId: string) => ProblemItem[];

  setLoading: (loading: boolean) => void;
}

export const useModuleItemStore = create<ModuleItemState>((set, get) => ({
  descriptionPoints: {},
  problemItems: {},
  loading: false,

  setLoading: (loading) => set({ loading }),

  // Description Points
  addDescriptionPoint: async (userId, moduleId, itemData) => {
    try {
      if (!db) {
        throw new Error("Firebase Firestore is not initialized");
      }
      // Remove undefined fields - Firestore doesn't accept undefined values
      const itemDataClean: any = {
        text: itemData.text,
        completed: itemData.completed || false,
        id: `desc-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
        createdAt: Date.now(),
      };

      if (itemData.notes && itemData.notes.trim()) {
        itemDataClean.notes = itemData.notes.trim();
      }

      const item: DescriptionPoint = itemDataClean as DescriptionPoint;

      const itemRef = doc(
        db,
        "users",
        userId,
        "modules",
        moduleId,
        "descriptionPoints",
        item.id
      );
      await setDoc(itemRef, itemDataClean);

      set((state) => ({
        descriptionPoints: {
          ...state.descriptionPoints,
          [moduleId]: [...(state.descriptionPoints[moduleId] || []), item],
        },
      }));

      // Recalculate module progress
      await useModuleStore.getState().calculateModuleProgress(userId, moduleId);
    } catch (error) {
      console.error("Error adding description point:", error);
      throw error;
    }
  },

  updateDescriptionPoint: async (userId, moduleId, itemId, updates) => {
    try {
      if (!db) {
        throw new Error("Firebase Firestore is not initialized");
      }
      const itemRef = doc(
        db,
        "users",
        userId,
        "modules",
        moduleId,
        "descriptionPoints",
        itemId
      );

      // Clean updates - remove undefined fields
      const cleanUpdates: any = {};
      if (updates.completed !== undefined) {
        cleanUpdates.completed = updates.completed;
      }
      if (updates.text !== undefined) {
        cleanUpdates.text = updates.text;
      }
      if (updates.notes !== undefined) {
        if (updates.notes && updates.notes.trim()) {
          cleanUpdates.notes = updates.notes.trim();
        } else {
          // Use deleteField to remove the field if empty
          cleanUpdates.notes = deleteField();
        }
      }
      if (updates.completedAt !== undefined) {
        if (updates.completedAt) {
          cleanUpdates.completedAt = updates.completedAt;
        } else {
          // Use deleteField to remove completedAt when unchecking
          cleanUpdates.completedAt = deleteField();
        }
      }

      await updateDoc(itemRef, cleanUpdates);

      // Update local state
      set((state) => ({
        descriptionPoints: {
          ...state.descriptionPoints,
          [moduleId]: (state.descriptionPoints[moduleId] || []).map((item) => {
            if (item.id === itemId) {
              const updated = { ...item, ...cleanUpdates };
              if (
                cleanUpdates.completedAt === undefined ||
                cleanUpdates.completedAt === null
              ) {
                delete updated.completedAt;
              }
              return updated;
            }
            return item;
          }),
        },
      }));

      // Recalculate module progress
      await useModuleStore.getState().calculateModuleProgress(userId, moduleId);
    } catch (error) {
      console.error("Error updating description point:", error);
      throw error;
    }
  },

  deleteDescriptionPoint: async (userId, moduleId, itemId) => {
    try {
      if (!db) {
        throw new Error("Firebase Firestore is not initialized");
      }
      const itemRef = doc(
        db,
        "users",
        userId,
        "modules",
        moduleId,
        "descriptionPoints",
        itemId
      );
      await deleteDoc(itemRef);

      set((state) => ({
        descriptionPoints: {
          ...state.descriptionPoints,
          [moduleId]: (state.descriptionPoints[moduleId] || []).filter(
            (item) => item.id !== itemId
          ),
        },
      }));

      // Recalculate module progress
      await useModuleStore.getState().calculateModuleProgress(userId, moduleId);
    } catch (error) {
      console.error("Error deleting description point:", error);
      throw error;
    }
  },

  toggleDescriptionPoint: async (userId, moduleId, itemId) => {
    const state = get();
    const items = state.descriptionPoints[moduleId] || [];
    const item = items.find((i) => i.id === itemId);
    if (!item) return;

    const completed = !item.completed;
    const updates: any = {
      completed,
    };

    if (completed) {
      updates.completedAt = Date.now();
    } else {
      // When unchecking, set to undefined so updateDescriptionPoint will delete it
      updates.completedAt = undefined;
    }

    await state.updateDescriptionPoint(userId, moduleId, itemId, updates);
  },

  // Problem Items
  addProblemItem: async (userId, moduleId, itemData) => {
    try {
      if (!db) {
        throw new Error("Firebase Firestore is not initialized");
      }
      // Remove undefined fields - Firestore doesn't accept undefined values
      const itemDataClean: any = {
        title: itemData.title,
        notes: itemData.notes,
        status: itemData.status || "not_started",
        completed: itemData.completed || false,
        id: `prob-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
        createdAt: Date.now(),
      };

      if (itemData.url && itemData.url.trim()) {
        itemDataClean.url = itemData.url.trim();
      }

      const item: ProblemItem = itemDataClean as ProblemItem;

      const itemRef = doc(
        db,
        "users",
        userId,
        "modules",
        moduleId,
        "problemItems",
        item.id
      );
      await setDoc(itemRef, itemDataClean);

      set((state) => ({
        problemItems: {
          ...state.problemItems,
          [moduleId]: [...(state.problemItems[moduleId] || []), item],
        },
      }));

      // Recalculate module progress
      await useModuleStore.getState().calculateModuleProgress(userId, moduleId);
    } catch (error) {
      console.error("Error adding problem item:", error);
      throw error;
    }
  },

  updateProblemItem: async (userId, moduleId, itemId, updates) => {
    try {
      if (!db) {
        throw new Error("Firebase Firestore is not initialized");
      }
      const itemRef = doc(
        db,
        "users",
        userId,
        "modules",
        moduleId,
        "problemItems",
        itemId
      );

      // Clean updates - remove undefined fields
      const cleanUpdates: any = {};
      if (updates.title !== undefined) {
        cleanUpdates.title = updates.title;
      }
      if (updates.notes !== undefined) {
        cleanUpdates.notes = updates.notes;
      }
      if (updates.status !== undefined) {
        cleanUpdates.status = updates.status;
      }
      if (updates.completed !== undefined) {
        cleanUpdates.completed = updates.completed;
      }
      if (updates.url !== undefined) {
        if (updates.url && updates.url.trim()) {
          cleanUpdates.url = updates.url.trim();
        } else {
          cleanUpdates.url = deleteField();
        }
      }
      if (updates.completedAt !== undefined) {
        if (updates.completedAt) {
          cleanUpdates.completedAt = updates.completedAt;
        } else {
          cleanUpdates.completedAt = deleteField();
        }
      }

      await updateDoc(itemRef, cleanUpdates);

      // Update local state
      set((state) => ({
        problemItems: {
          ...state.problemItems,
          [moduleId]: (state.problemItems[moduleId] || []).map((item) => {
            if (item.id === itemId) {
              const updated = { ...item, ...cleanUpdates };
              if (
                cleanUpdates.completedAt === undefined ||
                cleanUpdates.completedAt === null
              ) {
                delete updated.completedAt;
              }
              if (cleanUpdates.url === undefined || cleanUpdates.url === null) {
                delete updated.url;
              }
              return updated;
            }
            return item;
          }),
        },
      }));

      // Recalculate module progress
      await useModuleStore.getState().calculateModuleProgress(userId, moduleId);
    } catch (error) {
      console.error("Error updating problem item:", error);
      throw error;
    }
  },

  deleteProblemItem: async (userId, moduleId, itemId) => {
    try {
      if (!db) {
        throw new Error("Firebase Firestore is not initialized");
      }
      const itemRef = doc(
        db,
        "users",
        userId,
        "modules",
        moduleId,
        "problemItems",
        itemId
      );
      await deleteDoc(itemRef);

      set((state) => ({
        problemItems: {
          ...state.problemItems,
          [moduleId]: (state.problemItems[moduleId] || []).filter(
            (item) => item.id !== itemId
          ),
        },
      }));

      // Recalculate module progress
      await useModuleStore.getState().calculateModuleProgress(userId, moduleId);
    } catch (error) {
      console.error("Error deleting problem item:", error);
      throw error;
    }
  },

  toggleProblemItem: async (userId, moduleId, itemId) => {
    const state = get();
    const items = state.problemItems[moduleId] || [];
    const item = items.find((i) => i.id === itemId);
    if (!item) return;

    const completed = !item.completed;
    const updates: any = {
      completed,
    };

    if (completed) {
      updates.completedAt = Date.now();
    } else {
      // When unchecking, set to undefined so updateProblemItem will delete it
      updates.completedAt = undefined;
    }

    await state.updateProblemItem(userId, moduleId, itemId, updates);
  },

  loadModuleItems: async (userId, moduleId) => {
    set({ loading: true });
    try {
      if (!db) {
        throw new Error("Firebase Firestore is not initialized");
      }
      // Load description points
      const descRef = collection(
        db,
        "users",
        userId,
        "modules",
        moduleId,
        "descriptionPoints"
      );
      const descSnapshot = await getDocs(
        query(descRef, orderBy("createdAt", "asc"))
      );
      const descriptionPoints: DescriptionPoint[] = [];
      descSnapshot.forEach((doc) => {
        descriptionPoints.push(doc.data() as DescriptionPoint);
      });

      // Load problem items
      const probRef = collection(
        db,
        "users",
        userId,
        "modules",
        moduleId,
        "problemItems"
      );
      const probSnapshot = await getDocs(
        query(probRef, orderBy("createdAt", "asc"))
      );
      const problemItems: ProblemItem[] = [];
      probSnapshot.forEach((doc) => {
        problemItems.push(doc.data() as ProblemItem);
      });

      set((state) => ({
        descriptionPoints: {
          ...state.descriptionPoints,
          [moduleId]: descriptionPoints,
        },
        problemItems: {
          ...state.problemItems,
          [moduleId]: problemItems,
        },
        loading: false,
      }));

      return { descriptionPoints, problemItems };
    } catch (error) {
      console.error("Error loading module items:", error);
      set({ loading: false });
      throw error;
    }
  },

  getDescriptionPoints: (moduleId) => {
    return get().descriptionPoints[moduleId] || [];
  },

  getProblemItems: (moduleId) => {
    return get().problemItems[moduleId] || [];
  },
}));
