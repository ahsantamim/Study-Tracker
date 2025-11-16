import { create } from "zustand";
import {
  User,
  signInWithPopup,
  GoogleAuthProvider,
  signOut as firebaseSignOut,
  onAuthStateChanged,
} from "firebase/auth";
import { doc, setDoc, getDoc } from "firebase/firestore";
import { auth, db } from "@/lib/firebase/config";

interface UserProfile {
  uid: string;
  email: string | null;
  displayName: string | null;
  photoURL: string | null;
  createdAt: number;
}

interface AuthState {
  user: User | null;
  userProfile: UserProfile | null;
  loading: boolean;
  setUser: (user: User | null) => void;
  setUserProfile: (profile: UserProfile | null) => void;
  setLoading: (loading: boolean) => void;
  signInWithGoogle: () => Promise<void>;
  signOut: () => Promise<void>;
  initializeAuth: () => () => void;
}

export const useAuthStore = create<AuthState>((set, get) => ({
  user: null,
  userProfile: null,
  loading: true,

  setUser: (user) => set({ user }),
  setUserProfile: (profile) => set({ userProfile: profile }),
  setLoading: (loading) => set({ loading }),

  signInWithGoogle: async () => {
    try {
      if (!auth || !db) {
        throw new Error("Firebase auth or db not initialized");
      }
      const provider = new GoogleAuthProvider();
      const result = await signInWithPopup(auth, provider);
      const user = result.user;

      // Store user profile in Firestore
      const userProfile: UserProfile = {
        uid: user.uid,
        email: user.email,
        displayName: user.displayName,
        photoURL: user.photoURL,
        createdAt: Date.now(),
      };

      const userRef = doc(db, "users", user.uid);
      const userSnap = await getDoc(userRef);

      if (!userSnap.exists()) {
        await setDoc(userRef, userProfile);
      } else {
        // Update existing profile
        await setDoc(
          userRef,
          {
            ...userProfile,
            createdAt: userSnap.data()?.createdAt || userProfile.createdAt,
          },
          { merge: true }
        );
      }

      set({ user, userProfile });
    } catch (error) {
      console.error("Error signing in with Google:", error);
      throw error;
    }
  },

  signOut: async () => {
    try {
      if (!auth) {
        throw new Error("Firebase auth not initialized");
      }
      await firebaseSignOut(auth);
      set({ user: null, userProfile: null });
    } catch (error) {
      console.error("Error signing out:", error);
      throw error;
    }
  },

  initializeAuth: () => {
    if (typeof window === "undefined") {
      // On server-side, just set loading to false
      set({ loading: false });
      return () => {};
    }

    // Ensure auth and db are available
    if (!auth || !db) {
      console.error("Firebase auth or db not initialized");
      set({ loading: false });
      return () => {};
    }

    try {
      if (!db) {
        set({ loading: false });
        return () => {};
      }
      const unsubscribe = onAuthStateChanged(auth, async (user) => {
        try {
          if (user && db) {
            const userRef = doc(db, "users", user.uid);
            const userSnap = await getDoc(userRef);

            const userProfile: UserProfile = userSnap.exists()
              ? (userSnap.data() as UserProfile)
              : {
                  uid: user.uid,
                  email: user.email,
                  displayName: user.displayName,
                  photoURL: user.photoURL,
                  createdAt: Date.now(),
                };

            if (!userSnap.exists()) {
              await setDoc(userRef, userProfile);
            }

            set({ user, userProfile, loading: false });
          } else {
            set({ user: null, userProfile: null, loading: false });
          }
        } catch (error) {
          console.error("Error in auth state change handler:", error);
          set({ user: null, userProfile: null, loading: false });
        }
      });

      return unsubscribe;
    } catch (error) {
      console.error("Error initializing auth:", error);
      set({ loading: false });
      return () => {};
    }
  },
}));
