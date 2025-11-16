"use client";

import { useState } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  ArrowRight,
  BookOpen,
  MoreVertical,
  Trash2,
  Edit2,
} from "lucide-react";
import { Branch } from "@/lib/types/syllabus";
import { useRouter } from "next/navigation";
import { useModuleStore } from "@/lib/stores/module-store";
import { useModuleItemStore } from "@/lib/stores/module-item-store";
import { useBranchStore } from "@/lib/stores/branch-store";
import { useAuthStore } from "@/lib/stores/auth-store";
import { useStudyLogStore } from "@/lib/stores/study-log-store";
import { EditBranchDialog } from "./edit-branch-dialog";

interface BranchCardProps {
  branch: Branch;
}

export function BranchCard({ branch }: BranchCardProps) {
  const router = useRouter();
  const { user } = useAuthStore();
  const { getModulesByBranch } = useModuleStore();
  const { deleteBranch } = useBranchStore();
  const { deleteLog } = useStudyLogStore();
  const modules = getModulesByBranch(branch.id);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [showEditDialog, setShowEditDialog] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  // Calculate branch progress
  const calculateBranchProgress = () => {
    if (modules.length === 0) return 0;

    const totalProgress = modules.reduce(
      (sum, module) => sum + module.progress,
      0
    );
    return Math.round(totalProgress / modules.length);
  };

  const progress = calculateBranchProgress();

  const handleViewModules = () => {
    router.push(`/branch/${branch.id}`);
  };

  const handleDelete = async () => {
    if (!user) return;

    setIsDeleting(true);
    try {
      const { deleteModule } = useModuleStore.getState();
      const { loadModuleItems, deleteDescriptionPoint, deleteProblemItem } =
        useModuleItemStore.getState();
      const { loadLogs, deleteLog } = useStudyLogStore.getState();

      // Delete all modules under this branch
      for (const moduleItem of modules) {
        try {
          // Load module items first
          const { descriptionPoints, problemItems } = await loadModuleItems(
            user.uid,
            moduleItem.id
          );

          // Delete all description points
          for (const point of descriptionPoints) {
            try {
              await deleteDescriptionPoint(user.uid, moduleItem.id, point.id);
            } catch (error) {
              console.error(
                `Error deleting description point ${point.id}:`,
                error
              );
            }
          }

          // Delete all problem items
          for (const item of problemItems) {
            try {
              await deleteProblemItem(user.uid, moduleItem.id, item.id);
            } catch (error) {
              console.error(`Error deleting problem item ${item.id}:`, error);
            }
          }

          // Delete the module
          await deleteModule(user.uid, moduleItem.id);
        } catch (error) {
          console.error(`Error deleting module ${moduleItem.id}:`, error);
        }
      }

      // Delete all study logs for this branch
      await loadLogs(user.uid, branch.id);
      const branchLogs = useStudyLogStore
        .getState()
        .logs.filter((log) => log.branchId === branch.id);
      for (const log of branchLogs) {
        try {
          await deleteLog(user.uid, log.id);
        } catch (error) {
          console.error(`Error deleting log ${log.id}:`, error);
        }
      }

      // Finally, delete the branch
      await deleteBranch(user.uid, branch.id);
      setShowDeleteDialog(false);
    } catch (error) {
      console.error("Error deleting branch:", error);
      alert("Failed to delete branch. Please try again.");
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="h-full">
      <Card
        className="glass-strong premium-shadow overflow-hidden cursor-pointer border-[#023020]/50 bg-[#023020]/15 shadow-gray-900/50 min-h-[280px] h-full flex flex-col"
        onClick={handleViewModules}
      >
        <CardHeader>
          <div className="flex items-start justify-between">
            <div className="flex-1">
              <div className="flex items-center gap-3 mb-3">
                <div className="p-2 rounded-lg bg-[#023020]/30 border border-[#023020]/50">
                  <BookOpen className="h-5 w-5 md:h-6 md:w-6 text-[#023020]" />
                </div>
                <CardTitle className="text-xl md:text-2xl font-bold tracking-tight text-[#FAF9F6]">
                  {branch.name}
                </CardTitle>
              </div>
              {branch.description && (
                <CardDescription className="mt-2 text-[#FAF9F6]/70">
                  {branch.description}
                </CardDescription>
              )}
            </div>
            <DropdownMenu>
              <DropdownMenuTrigger asChild onClick={(e) => e.stopPropagation()}>
                <Button
                  variant="ghost"
                  size="sm"
                  className="h-8 w-8 p-0 text-[#FAF9F6]/70 hover:text-[#FAF9F6] hover:bg-[#023020]/30"
                >
                  <MoreVertical className="h-4 w-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent
                align="end"
                className="bg-[#023020]/90 border-[#023020]/50"
              >
                <DropdownMenuItem
                  onClick={(e) => {
                    e.stopPropagation();
                    setShowEditDialog(true);
                  }}
                  className="cursor-pointer"
                >
                  <Edit2 className="h-4 w-4 mr-2" />
                  Edit Branch
                </DropdownMenuItem>
                <DropdownMenuItem
                  onClick={(e) => {
                    e.stopPropagation();
                    setShowDeleteDialog(true);
                  }}
                  className="text-red-400 focus:text-red-300 focus:bg-red-500/20 cursor-pointer"
                >
                  <Trash2 className="h-4 w-4 mr-2" />
                  Delete Branch
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </CardHeader>
        <CardContent className="flex-1 flex flex-col justify-between">
          <div className="space-y-3 flex-1">
            <div className="space-y-3">
              <div className="flex items-center justify-between text-sm md:text-base">
                <span className="text-[#FAF9F6]/70 font-medium">Progress</span>
                <span className="font-bold text-[#023020] text-lg">
                  {progress}%
                </span>
              </div>
              <Progress value={progress} className="h-2.5 md:h-3" />
              <p className="text-xs md:text-sm text-[#FAF9F6]/60 font-medium">
                {modules.length} {modules.length === 1 ? "module" : "modules"}
              </p>
            </div>
          </div>
          <Button
            variant="outline"
            className="w-full text-[#FAF9F6] font-medium mt-4"
            onClick={(e) => {
              e.stopPropagation();
              handleViewModules();
            }}
          >
            View Modules
            <ArrowRight className="h-4 w-4 ml-2" />
          </Button>
        </CardContent>
      </Card>

      <Dialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
        <DialogContent className="bg-[#023020]/70 border-[#023020]">
          <DialogHeader>
            <DialogTitle className="text-xl text-[#FAF9F6]">
              Delete Branch
            </DialogTitle>
            <DialogDescription className="text-[#FAF9F6]/70">
              Are you sure you want to delete &quot;{branch.name}&quot;? This
              will permanently delete this branch, all {modules.length} module
              {modules.length !== 1 ? "s" : ""} under it, all items, and all
              related study logs. This action cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setShowDeleteDialog(false)}
              disabled={isDeleting}
            >
              Cancel
            </Button>
            <Button
              variant="destructive"
              onClick={handleDelete}
              disabled={isDeleting}
              className="bg-red-600 hover:bg-red-700 text-white"
            >
              {isDeleting ? "Deleting..." : "Delete Branch"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {showEditDialog && (
        <EditBranchDialog
          branch={branch}
          open={showEditDialog}
          onOpenChange={setShowEditDialog}
        />
      )}
    </div>
  );
}
