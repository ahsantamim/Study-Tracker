"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuthStore } from "@/lib/stores/auth-store";
import LoginPage from "@/components/auth/login-page";

export default function Home() {
  const router = useRouter();
  const { user, loading, initializeAuth } = useAuthStore();

  useEffect(() => {
    // Initialize Firebase auth state listener
    const unsubscribe = initializeAuth();

    return () => {
      if (unsubscribe) unsubscribe();
    };
  }, [initializeAuth]);

  useEffect(() => {
    if (!loading && user) {
      router.push("/dashboard");
    }
  }, [user, loading, router]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-black">
        <div className="animate-pulse text-[#FAF9F6]/50 text-lg md:text-xl font-medium tracking-tight">
          Loading...
        </div>
      </div>
    );
  }

  if (!user) {
    return <LoginPage />;
  }

  return null;
}
