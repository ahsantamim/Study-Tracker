import { create } from "zustand";
import {
  collection,
  doc,
  setDoc,
  updateDoc,
  query,
  where,
  getDocs,
  orderBy,
  deleteDoc,
  deleteField,
} from "firebase/firestore";
import { db } from "@/lib/firebase/config";
import { StudyLog } from "@/lib/types/syllabus";

interface StudyLogState {
  logs: StudyLog[];
  loading: boolean;
  setLogs: (logs: StudyLog[]) => void;
  setLoading: (loading: boolean) => void;
  addLog: (
    userId: string,
    log: Omit<StudyLog, "id" | "userId" | "createdAt">
  ) => Promise<void>;
  updateLog: (
    userId: string,
    logId: string,
    updates: Partial<StudyLog>
  ) => Promise<void>;
  deleteLog: (userId: string, logId: string) => Promise<void>;
  loadLogs: (
    userId: string,
    branchId?: string,
    moduleId?: string
  ) => Promise<void>;
  getLogsByBranch: (branchId: string) => StudyLog[];
  getLogsByModule: (moduleId: string) => StudyLog[];
  getLogsByDateRange: (startDate: number, endDate: number) => StudyLog[];
  getTotalHoursToday: () => number;
  getTotalHoursThisWeek: () => number;
}

export const useStudyLogStore = create<StudyLogState>((set, get) => ({
  logs: [],
  loading: false,

  setLogs: (logs) => set({ logs }),
  setLoading: (loading) => set({ loading }),

  addLog: async (userId, logData) => {
    try {
      if (!db) {
        throw new Error("Firebase Firestore is not initialized.");
      }

      if (!userId) {
        throw new Error("User ID is missing. Please sign in.");
      }

      // Generate a unique ID
      const logId = `log-${Date.now()}-${Math.random()
        .toString(36)
        .substr(2, 9)}`;
      const logRef = doc(db, "users", userId, "studyLogs", logId);

      // Remove undefined fields - Firestore doesn't accept undefined values
      const logDataClean: any = {
        id: logId,
        userId,
        branchId: logData.branchId,
        moduleId: logData.moduleId,
        timestamp: logData.timestamp || Date.now(),
        notes: logData.notes.trim(),
        timeSpent: logData.timeSpent,
        createdAt: Date.now(),
      };

      // Only include optional fields if they exist
      if (logData.itemId && logData.itemId.trim()) {
        logDataClean.itemId = logData.itemId.trim();
      }

      if (logData.itemType) {
        logDataClean.itemType = logData.itemType;
      }

      if (logData.learningSummary && logData.learningSummary.trim()) {
        logDataClean.learningSummary = logData.learningSummary.trim();
      }

      if (logData.nextSteps && logData.nextSteps.trim()) {
        logDataClean.nextSteps = logData.nextSteps.trim();
      }

      const log: StudyLog = logDataClean as StudyLog;

      await setDoc(logRef, logDataClean);

      set((state) => ({
        logs: [...state.logs, log].sort((a, b) => b.timestamp - a.timestamp),
      }));
    } catch (error) {
      console.error("Error adding study log:", error);
      throw error;
    }
  },

  updateLog: async (userId, logId, updates) => {
    try {
      if (!db) {
        throw new Error("Firebase Firestore is not initialized.");
      }

      const logRef = doc(db, "users", userId, "studyLogs", logId);

      // Clean updates - remove undefined fields
      const cleanUpdates: any = {};
      if (updates.branchId !== undefined) {
        cleanUpdates.branchId = updates.branchId;
      }
      if (updates.moduleId !== undefined) {
        cleanUpdates.moduleId = updates.moduleId;
      }
      if (updates.timestamp !== undefined) {
        cleanUpdates.timestamp = updates.timestamp;
      }
      if (updates.notes !== undefined) {
        cleanUpdates.notes = updates.notes.trim();
      }
      if (updates.timeSpent !== undefined) {
        cleanUpdates.timeSpent = updates.timeSpent;
      }

      // Only include optional fields if they exist
      if (updates.itemId !== undefined) {
        if (updates.itemId && updates.itemId.trim()) {
          cleanUpdates.itemId = updates.itemId.trim();
        } else {
          cleanUpdates.itemId = deleteField();
        }
      }

      if (updates.itemType !== undefined) {
        if (updates.itemType) {
          cleanUpdates.itemType = updates.itemType;
        } else {
          cleanUpdates.itemType = deleteField();
        }
      }

      if (updates.learningSummary !== undefined) {
        if (updates.learningSummary && updates.learningSummary.trim()) {
          cleanUpdates.learningSummary = updates.learningSummary.trim();
        } else {
          cleanUpdates.learningSummary = deleteField();
        }
      }

      if (updates.nextSteps !== undefined) {
        if (updates.nextSteps && updates.nextSteps.trim()) {
          cleanUpdates.nextSteps = updates.nextSteps.trim();
        } else {
          cleanUpdates.nextSteps = deleteField();
        }
      }

      await updateDoc(logRef, cleanUpdates);

      set((state) => ({
        logs: state.logs
          .map((log) => (log.id === logId ? { ...log, ...cleanUpdates } : log))
          .sort((a, b) => b.timestamp - a.timestamp),
      }));
    } catch (error) {
      console.error("Error updating study log:", error);
      throw error;
    }
  },

  deleteLog: async (userId, logId) => {
    try {
      if (!db) {
        throw new Error("Firebase Firestore is not initialized");
      }
      const logRef = doc(db, "users", userId, "studyLogs", logId);
      await deleteDoc(logRef);

      set((state) => ({
        logs: state.logs.filter((l) => l.id !== logId),
      }));
    } catch (error) {
      console.error("Error deleting study log:", error);
      throw error;
    }
  },

  loadLogs: async (userId, branchId, moduleId) => {
    set({ loading: true });
    try {
      if (!db) {
        throw new Error("Firebase Firestore is not initialized");
      }
      const logsRef = collection(db, "users", userId, "studyLogs");
      let q;

      if (branchId) {
        // Filter by branchId only (sort client-side to avoid index requirement)
        q = query(logsRef, where("branchId", "==", branchId));
      } else if (moduleId) {
        // Filter by moduleId only (sort client-side to avoid index requirement)
        q = query(logsRef, where("moduleId", "==", moduleId));
      } else {
        // Load all logs ordered by timestamp
        q = query(logsRef, orderBy("timestamp", "desc"));
      }

      const snapshot = await getDocs(q);

      const logs: StudyLog[] = [];
      snapshot.forEach((doc) => {
        logs.push(doc.data() as StudyLog);
      });

      // Sort client-side by timestamp desc if we filtered
      if (branchId || moduleId) {
        logs.sort((a, b) => b.timestamp - a.timestamp);
      }

      set({ logs, loading: false });
    } catch (error) {
      console.error("Error loading study logs:", error);
      set({ loading: false });
      throw error;
    }
  },

  getLogsByBranch: (branchId) => {
    const { logs } = get();
    return logs.filter((log) => log.branchId === branchId);
  },

  getLogsByModule: (moduleId) => {
    const { logs } = get();
    return logs.filter((log) => log.moduleId === moduleId);
  },

  getLogsByDateRange: (startDate, endDate) => {
    const { logs } = get();
    return logs.filter(
      (log) => log.timestamp >= startDate && log.timestamp <= endDate
    );
  },

  getTotalHoursToday: () => {
    const { logs } = get();
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const todayStart = today.getTime();

    const todayLogs = logs.filter((log) => log.timestamp >= todayStart);
    const totalMinutes = todayLogs.reduce((sum, log) => sum + log.timeSpent, 0);
    return Math.round((totalMinutes / 60) * 10) / 10;
  },

  getTotalHoursThisWeek: () => {
    const { logs } = get();
    const today = new Date();
    const weekStart = new Date(today);
    weekStart.setDate(today.getDate() - today.getDay());
    weekStart.setHours(0, 0, 0, 0);

    const weekLogs = logs.filter((log) => log.timestamp >= weekStart.getTime());
    const totalMinutes = weekLogs.reduce((sum, log) => sum + log.timeSpent, 0);
    return Math.round((totalMinutes / 60) * 10) / 10;
  },
}));
