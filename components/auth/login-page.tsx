"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Chrome } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAuthStore } from "@/lib/stores/auth-store";
import { useRouter } from "next/navigation";

export default function LoginPage() {
  const [loading, setLoading] = useState(false);
  const { signInWithGoogle } = useAuthStore();
  const router = useRouter();

  const handleSignIn = async () => {
    try {
      setLoading(true);
      await signInWithGoogle();
      router.push("/dashboard");
    } catch (error) {
      console.error("Error signing in:", error);
      alert("Failed to sign in. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 relative overflow-hidden bg-black">
      {/* Background gradient effects */}
      <div className="absolute inset-0 premium-gradient opacity-60" />
      <div className="absolute inset-0 glass" />

      {/* Animated gradient orbs */}
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-[#023020]/20 rounded-full blur-3xl animate-glow" />
      <div
        className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-[#00FFAA]/10 rounded-full blur-3xl animate-glow"
        style={{ animationDelay: "1s" }}
      />

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="relative z-10 w-full max-w-md"
      >
        <div className="glass-strong premium-shadow rounded-2xl md:rounded-3xl p-8 md:p-10 space-y-8 md:space-y-10 border border-[#023020]/30">
          <div className="text-center space-y-5">
            <motion.div
              initial={{ scale: 0.9 }}
              animate={{ scale: 1 }}
              transition={{ delay: 0.2 }}
              className="flex flex-col items-center gap-4"
            >
              <div className="relative">
                <div className="absolute inset-0 rounded-2xl bg-gradient-to-br from-[#023020] to-[#00FFAA]/20 blur-xl opacity-50" />
                <div className="relative rounded-2xl bg-[#023020]/30 p-4 border border-[#023020]/50">
                  <Chrome className="h-12 w-12 md:h-14 md:w-14 text-[#00FFAA] neon-green" />
                </div>
              </div>
              <div>
                <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold text-[#FAF9F6] mb-3 tracking-tight leading-tight">
                  Tracker
                </h1>
                <p className="text-base md:text-lg text-[#FAF9F6]/70 font-medium tracking-tight">
                  Your Premium Learning Dashboard
                </p>
              </div>
            </motion.div>
          </div>

          <div className="space-y-6 md:space-y-8">
            <p className="text-center text-sm md:text-base text-[#FAF9F6]/70 leading-relaxed tracking-tight">
              Sign in with your Google account to access your personalized
              syllabus and study tracking dashboard.
            </p>

            <Button
              onClick={handleSignIn}
              disabled={loading}
              className="w-full h-12 md:h-14 text-base md:text-lg font-semibold tracking-tight bg-[#023020] hover:bg-[#023020]/90 border border-[#023020]/50 hover:border-[#00FFAA]/30 hover:shadow-lg hover:shadow-[#00FFAA]/20 text-[#FAF9F6] transition-all duration-300 group"
              size="lg"
            >
              {loading ? (
                <div className="flex items-center gap-3">
                  <div className="h-5 w-5 border-2 border-[#FAF9F6] border-t-transparent rounded-full animate-spin" />
                  <span>Signing in...</span>
                </div>
              ) : (
                <div className="flex items-center gap-3 group-hover:gap-4 transition-all">
                  <Chrome className="h-5 w-5 md:h-6 md:w-6" />
                  <span>Continue with Google</span>
                </div>
              )}
            </Button>
          </div>

          <div className="text-center text-xs md:text-sm text-[#FAF9F6]/50 font-medium tracking-tight">
            By continuing, you agree to our terms of service
          </div>
        </div>
      </motion.div>
    </div>
  );
}
