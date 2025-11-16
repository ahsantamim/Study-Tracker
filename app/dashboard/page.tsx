"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { MainLayout } from "@/components/layout/main-layout";
import { BranchCard } from "@/components/branch/branch-card";
import { ProgressCard } from "@/components/dashboard/progress-card";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { useBranchStore } from "@/lib/stores/branch-store";
import { useModuleStore } from "@/lib/stores/module-store";
import { useStudyLogStore } from "@/lib/stores/study-log-store";
import { useAuthStore } from "@/lib/stores/auth-store";
import { Clock, Target, BookOpen, TrendingUp } from "lucide-react";
import { useState } from "react";
import { recommendNextTopic } from "@/lib/utils/ai-automations";

export default function DashboardPage() {
  const router = useRouter();
  const { user } = useAuthStore();
  const { branches, loadBranches, loading: branchesLoading } = useBranchStore();
  const { modules, loadModules } = useModuleStore();
  const { loadLogs, getTotalHoursToday, getTotalHoursThisWeek } =
    useStudyLogStore();
  const [nextTopic, setNextTopic] = useState<string>("Loading...");

  useEffect(() => {
    if (user) {
      loadBranches(user.uid);
      loadModules(user.uid);
      loadLogs(user.uid);
    }
  }, [user, loadBranches, loadModules, loadLogs]);

  useEffect(() => {
    // Calculate overall progress
    const calculateTotalProgress = () => {
      if (branches.length === 0) return 0;

      // For each branch, calculate its progress
      const branchProgresses = branches.map((branch) => {
        const branchModules = modules.filter((m) => m.branchId === branch.id);
        if (branchModules.length === 0) return 0;

        const totalProgress = branchModules.reduce(
          (sum, module) => sum + module.progress,
          0
        );
        return Math.round(totalProgress / branchModules.length);
      });

      const totalProgress = branchProgresses.reduce((sum, p) => sum + p, 0);
      return Math.round(totalProgress / branchProgresses.length);
    };

    const totalProgress = calculateTotalProgress();
    setNextTopic(`Overall Progress: ${totalProgress}%`);
  }, [branches, modules]);

  const hoursToday = getTotalHoursToday();
  const hoursThisWeek = getTotalHoursThisWeek();

  // Calculate overall progress across all branches
  const calculateOverallProgress = () => {
    if (branches.length === 0 || modules.length === 0) return 0;

    const totalProgress = modules.reduce(
      (sum, module) => sum + module.progress,
      0
    );
    return Math.round(totalProgress / modules.length);
  };

  const overallProgress = calculateOverallProgress();

  return (
    <MainLayout>
      <div className="space-y-8">
        <div>
          <h1 className="text-3xl font-bold mb-2">Dashboard</h1>
          <p className="text-muted-foreground">
            Track your learning progress across all branches
          </p>
        </div>

        {/* Overall Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <ProgressCard
            title="Overall Progress"
            progress={overallProgress}
            subtitle={`${branches.length} branches, ${modules.length} modules`}
            icon={Target}
          />
          <Card className="glass-strong premium-shadow border-[#023020]/50 bg-[#023020]/15 min-h-[280px] h-full flex flex-col">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-lg">
                <Clock className="h-5 w-5" />
                Study Time
              </CardTitle>
            </CardHeader>
            <CardContent className="flex-1 flex flex-col justify-center">
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">Today</span>
                  <span className="text-2xl font-bold">{hoursToday}h</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">
                    This Week
                  </span>
                  <span className="text-2xl font-bold">{hoursThisWeek}h</span>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card className="glass-strong premium-shadow border-[#023020]/50 bg-[#023020]/15 min-h-[280px] h-full flex flex-col">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-lg">
                <TrendingUp className="h-5 w-5" />
                Active Branches
              </CardTitle>
            </CardHeader>
            <CardContent className="flex-1 flex flex-col justify-center">
              <div className="text-3xl font-bold">{branches.length}</div>
              <p className="text-sm text-muted-foreground mt-1">
                {modules.length} total modules
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Branches Grid */}
        <div>
          <h2 className="text-2xl font-bold mb-4">Branches</h2>
          {branchesLoading ? (
            <div className="flex items-center justify-center py-12">
              <div className="animate-pulse text-muted-foreground">
                Loading branches...
              </div>
            </div>
          ) : branches.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 glass-strong premium-shadow rounded-2xl border border-[#023020]/50 bg-[#023020]/15 shadow-gray-900/50">
              <p className="text-lg text-[#FAF9F6]/70 mb-4">No branches yet</p>
              <p className="text-sm text-[#FAF9F6]/60 mb-6">
                Go to Syllabus page to create your first branch
              </p>
              <Button onClick={() => router.push("/syllabus")}>
                Go to Syllabus
              </Button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {branches.map((branch) => (
                <div key={branch.id} className="h-full">
                  <BranchCard branch={branch} />
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </MainLayout>
  );
}
