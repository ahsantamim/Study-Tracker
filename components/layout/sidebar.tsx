"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  BookOpen,
  BookMarked,
  Settings,
  LogOut,
  GraduationCap,
  Database,
} from "lucide-react";
import { cn } from "@/lib/utils/cn";
import { useAuthStore } from "@/lib/stores/auth-store";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";

const navItems = [
  {
    name: "Dashboard",
    href: "/dashboard",
    icon: LayoutDashboard,
  },
  {
    name: "Syllabus",
    href: "/syllabus",
    icon: BookOpen,
  },
  {
    name: "Study Logs",
    href: "/logs",
    icon: BookMarked,
  },
  {
    name: "Settings",
    href: "/settings",
    icon: Settings,
  },
  {
    name: "Seed Data",
    href: "/seed",
    icon: Database,
  },
];

export function Sidebar() {
  const pathname = usePathname();
  const { signOut, userProfile } = useAuthStore();
  const router = useRouter();

  const handleSignOut = async () => {
    try {
      await signOut();
      router.push("/");
    } catch (error) {
      console.error("Error signing out:", error);
    }
  };

  return (
    <aside className="fixed left-0 top-0 h-screen w-72 premium-shadow z-40 border-r border-[#023020]/80 bg-[#023020]/40 backdrop-blur-xl rounded-r-2xl">
      <div className="flex h-full flex-col p-6 md:p-8">
        {/* Logo Section - Premium Typography */}
        <div className="mb-10 md:mb-12">
          <Link href="/dashboard" className="flex items-center gap-3">
            <div className="rounded-lg bg-[#023020]/30 p-2.5 border border-[#023020]/50">
              <GraduationCap className="h-6 w-6 md:h-7 md:w-7 text-[#023020]" />
            </div>
            <div>
              <h1 className="text-2xl md:text-3xl font-bold tracking-tight text-[#FAF9F6]">
                Tracker
              </h1>
              <p className="text-xs md:text-sm text-[#FAF9F6]/60 mt-0.5 font-medium tracking-wide uppercase letter-spacing-wider">
                Learning Hub
              </p>
            </div>
          </Link>
        </div>

        {/* Navigation */}
        <nav className="flex-1 space-y-1">
          {navItems.map((item, index) => {
            const isActive = pathname === item.href;
            const Icon = item.icon;

            return (
              <Link key={item.href} href={item.href}>
                <div
                  className={cn(
                    "flex items-center gap-3 px-4 py-3 md:px-5 md:py-3.5 rounded-lg transition-colors duration-200 cursor-pointer relative",
                    isActive
                      ? "bg-[#023020]/40 text-[#FAF9F6] border border-[#023020]/60"
                      : "text-[#FAF9F6]/70 hover:text-[#FAF9F6] hover:bg-[#023020]/20 border border-transparent hover:border-[#023020]/30"
                  )}
                >
                  {isActive && (
                    <div className="absolute left-0 top-0 bottom-0 w-1 bg-[#023020] rounded-r-full" />
                  )}
                  <Icon
                    className={cn(
                      "h-5 w-5 md:h-5 md:w-5",
                      isActive ? "text-[#023020]" : "text-[#FAF9F6]/60"
                    )}
                  />
                  <span className="font-medium text-sm md:text-base tracking-tight">
                    {item.name}
                  </span>
                </div>
              </Link>
            );
          })}
        </nav>

        {/* User Profile Section */}
        {userProfile && (
          <div className="mt-auto space-y-4 border-t border-[#023020]/20  pt-6">
            <div className="flex  items-center gap-3 px-4 py-3 rounded-lg glass hover:glass-strong transition-all group">
              {userProfile.photoURL && (
                <div className="relative">
                  <div className="absolute inset-0 rounded-full bg-gradient-to-br from-[#023020] to-[#00FFAA]/20 blur-md opacity-0 group-hover:opacity-50 transition-opacity" />
                  <img
                    src={userProfile.photoURL}
                    alt={userProfile.displayName || "User"}
                    className="relative h-10 w-10 md:h-11 md:w-11 rounded-full border-2 border-[#023020]/50 ring-2 ring-[#023020]/20"
                  />
                </div>
              )}
              <div className="flex-1 min-w-0">
                <p className="text-sm md:text-base font-semibold text-[#FAF9F6] truncate tracking-tight">
                  {userProfile.displayName || "User"}
                </p>
                <p className="text-xs md:text-sm text-[#FAF9F6]/60 truncate font-medium">
                  {userProfile.email}
                </p>
              </div>
            </div>

            <Button
              onClick={handleSignOut}
              variant="ghost"
              className="w-full justify-start text-[#FAF9F6]/70 hover:text-[#FAF9F6] hover:bg-[#023020]/30 border border-transparent hover:border-[#023020]/30 transition-all group"
            >
              <LogOut className="h-4 w-4 mr-2 group-hover:text-[#00FFAA]/80 transition-colors" />
              <span className="font-medium text-sm md:text-base tracking-tight">
                Sign Out
              </span>
            </Button>
          </div>
        )}
      </div>
    </aside>
  );
}
