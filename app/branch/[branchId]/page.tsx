"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { MainLayout } from "@/components/layout/main-layout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Calendar, BookOpen } from "lucide-react";
import { AddModuleDialog } from "@/components/module/add-module-dialog";
import { ModuleViewDialog } from "@/components/module/module-view-dialog";
import { EditBranchDialog } from "@/components/branch/edit-branch-dialog";
import { useBranchStore } from "@/lib/stores/branch-store";
import { useModuleStore } from "@/lib/stores/module-store";
import { useAuthStore } from "@/lib/stores/auth-store";
import { Module } from "@/lib/types/syllabus";
import { format } from "date-fns";

export default function BranchModulesPage() {
  const params = useParams();
  const router = useRouter();
  const branchId = params.branchId as string;
  const { user } = useAuthStore();
  const { getBranch, loading: branchLoading } = useBranchStore();
  const { modules, loadModules, loading: modulesLoading } = useModuleStore();
  const [branch, setBranch] = useState<any>(null);
  const [selectedModule, setSelectedModule] = useState<Module | null>(null);
  const [showModuleDialog, setShowModuleDialog] = useState(false);

  useEffect(() => {
    if (user && branchId) {
      loadModules(user.uid, branchId);
      getBranch(user.uid, branchId).then(setBranch);
    }
  }, [user, branchId, loadModules, getBranch]);

  const branchModules = modules.filter((m) => m.branchId === branchId);

  if (branchLoading || modulesLoading) {
    return (
      <MainLayout>
        <div className="flex items-center justify-center py-12">
          <div className="animate-pulse text-muted-foreground">Loading...</div>
        </div>
      </MainLayout>
    );
  }

  if (!branch) {
    return (
      <MainLayout>
        <div className="text-center py-12">
          <p className="text-muted-foreground">Branch not found</p>
          <Button onClick={() => router.push("/dashboard")} className="mt-4">
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Dashboard
          </Button>
        </div>
      </MainLayout>
    );
  }

  const calculateBranchProgress = () => {
    if (branchModules.length === 0) return 0;
    const totalProgress = branchModules.reduce(
      (sum, module) => sum + module.progress,
      0
    );
    return Math.round(totalProgress / branchModules.length);
  };

  const progress = calculateBranchProgress();

  return (
    <MainLayout>
      <div className="space-y-8">
        <div className="flex items-center gap-4">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => router.push("/dashboard")}
          >
            <ArrowLeft className="h-4 w-4" />
          </Button>
          <div className="flex-1">
            <div className="flex items-center gap-3">
              <h1 className="text-3xl font-bold mb-2">{branch.name}</h1>
              <EditBranchDialog branch={branch} />
            </div>
            {branch.description && (
              <p className="text-muted-foreground">{branch.description}</p>
            )}
          </div>
          <AddModuleDialog branchId={branchId} />
        </div>

        {/* Branch Progress */}
        <Card className="glass-strong premium-shadow border-[#023020]/50 bg-[#023020]/15 min-h-[280px] h-full flex flex-col">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <BookOpen className="h-5 w-5" />
              Branch Progress
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground">Overall Progress</span>
                <span className="font-medium">{progress}%</span>
              </div>
              <Progress value={progress} className="h-2" />
              <p className="text-xs text-muted-foreground">
                {branchModules.length}{" "}
                {branchModules.length === 1 ? "module" : "modules"}
              </p>
            </div>
          </CardContent>
        </Card>

        {/* Modules List */}
        <div>
          <h2 className="text-2xl font-bold mb-4">Modules</h2>
          {branchModules.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 glass-strong premium-shadow rounded-2xl border border-[#023020]/50 bg-[#023020]/15 shadow-gray-900/50">
              <p className="text-lg text-[#FAF9F6]/70 mb-4">No modules yet</p>
              <p className="text-sm text-[#FAF9F6]/60 mb-6">
                Create your first module in this branch
              </p>
              <AddModuleDialog branchId={branchId} />
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {branchModules.map((module) => (
                <div
                  key={module.id}
                  onClick={() => {
                    setSelectedModule(module);
                    setShowModuleDialog(true);
                  }}
                >
                  <Card className="glass-strong premium-shadow border-[#023020]/50 bg-[#023020]/15 shadow-gray-900/50 cursor-pointer transition-all hover:border-[#023020]/70 min-h-[280px] h-full flex flex-col">
                    <CardHeader>
                      <CardTitle className="text-xl mb-2">
                        {module.title}
                      </CardTitle>
                      {module.description && (
                        <p className="text-sm text-[#FAF9F6]/70 mb-4 line-clamp-2">
                          {module.description}
                        </p>
                      )}
                      <div className="space-y-2">
                        <div className="flex items-center justify-between text-sm">
                          <span className="text-[#FAF9F6]/70">Progress</span>
                          <span className="font-medium text-[#023020]">
                            {module.progress}%
                          </span>
                        </div>
                        <Progress value={module.progress} className="h-2" />
                      </div>
                    </CardHeader>
                    <CardContent className="flex-1 flex flex-col justify-end">
                      <div className="space-y-2 text-xs text-[#FAF9F6]/60">
                        <div className="flex items-center gap-2">
                          <Calendar className="h-3 w-3" />
                          <span>
                            Start:{" "}
                            {format(new Date(module.startDate), "MMM d, yyyy")}
                          </span>
                        </div>
                        {module.endDate && (
                          <div className="flex items-center gap-2">
                            <Calendar className="h-3 w-3" />
                            <span>
                              End:{" "}
                              {format(new Date(module.endDate), "MMM d, yyyy")}
                            </span>
                          </div>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <ModuleViewDialog
        module={selectedModule}
        open={showModuleDialog}
        onOpenChange={(open) => {
          setShowModuleDialog(open);
          if (!open) {
            setSelectedModule(null);
          }
        }}
      />
    </MainLayout>
  );
}
