"use client";

import { useEffect } from "react";
import { MainLayout } from "@/components/layout/main-layout";
import { BranchCard } from "@/components/branch/branch-card";
import { AddBranchDialog } from "@/components/branch/add-branch-dialog";
import { AddModuleDialog } from "@/components/module/add-module-dialog";
import { useBranchStore } from "@/lib/stores/branch-store";
import { useModuleStore } from "@/lib/stores/module-store";
import { useAuthStore } from "@/lib/stores/auth-store";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Plus } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";

export default function SyllabusPage() {
  const { user } = useAuthStore();
  const { branches, loadBranches, loading: branchesLoading } = useBranchStore();
  const { modules, loadModules } = useModuleStore();
  const router = useRouter();

  useEffect(() => {
    if (user) {
      loadBranches(user.uid);
      loadModules(user.uid);
    }
  }, [user, loadBranches, loadModules]);

  return (
    <MainLayout>
      <div className="space-y-8">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold mb-2">Syllabus</h1>
            <p className="text-muted-foreground">
              Create and manage your branches and modules
            </p>
          </div>
          <div className="flex gap-3">
            <AddBranchDialog />
            <AddModuleDialog />
          </div>
        </div>

        {branchesLoading ? (
          <div className="flex items-center justify-center py-12">
            <div className="animate-pulse text-[#FAF9F6]/70">
              Loading branches...
            </div>
          </div>
        ) : branches.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 glass-strong premium-shadow rounded-2xl border border-[#023020]/50 bg-[#023020]/15 shadow-gray-900/50">
            <p className="text-lg text-[#FAF9F6]/70 mb-4">No branches yet</p>
            <p className="text-sm text-[#FAF9F6]/60 mb-6">
              Create your first branch to start organizing your learning
            </p>
            <AddBranchDialog />
          </div>
        ) : (
          <Tabs defaultValue="branches" className="space-y-6">
            <TabsList className="glass">
              <TabsTrigger value="branches">
                Branches ({branches.length})
              </TabsTrigger>
              <TabsTrigger value="modules">
                All Modules ({modules.length})
              </TabsTrigger>
            </TabsList>

            <TabsContent value="branches" className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {branches.map((branch) => (
                  <div key={branch.id} className="h-full">
                    <BranchCard branch={branch} />
                  </div>
                ))}
              </div>
            </TabsContent>

            <TabsContent value="modules" className="space-y-6">
              {modules.length === 0 ? (
                <div className="text-center py-12 text-[#FAF9F6]/70">
                  No modules yet. Create a branch first, then add modules to it.
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {modules.map((module) => (
                    <div key={module.id} className="h-full">
                      <Link
                        href={`/branch/${module.branchId}`}
                        className="h-full block"
                      >
                        <Card className="glass-strong premium-shadow border-[#023020]/50 bg-[#023020]/15 shadow-gray-900/50 rounded-lg cursor-pointer transition-all min-h-[280px] h-full flex flex-col">
                          <CardHeader>
                            <h3 className="text-lg font-semibold mb-2 text-[#FAF9F6]">
                              {module.title}
                            </h3>
                            {module.description && (
                              <p className="text-sm text-[#FAF9F6]/70 mb-4 line-clamp-2">
                                {module.description}
                              </p>
                            )}
                            <div className="flex items-center justify-between text-sm">
                              <span className="text-[#FAF9F6]/70">
                                Progress
                              </span>
                              <span className="font-medium text-[#023020]">
                                {module.progress}%
                              </span>
                            </div>
                          </CardHeader>
                          <CardContent className="flex-1 flex flex-col justify-end">
                            <Button
                              variant="ghost"
                              size="sm"
                              className="w-full"
                              onClick={(e) => {
                                e.preventDefault();
                                router.push(`/branch/${module.branchId}`);
                              }}
                            >
                              View in Branch
                            </Button>
                          </CardContent>
                        </Card>
                      </Link>
                    </div>
                  ))}
                </div>
              )}
            </TabsContent>
          </Tabs>
        )}
      </div>
    </MainLayout>
  );
}
