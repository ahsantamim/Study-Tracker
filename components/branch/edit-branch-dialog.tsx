"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Edit2 } from "lucide-react";
import { useBranchStore } from "@/lib/stores/branch-store";
import { useAuthStore } from "@/lib/stores/auth-store";
import { Branch } from "@/lib/types/syllabus";

interface EditBranchDialogProps {
  branch: Branch;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  trigger?: React.ReactNode;
}

export function EditBranchDialog({
  branch,
  open: controlledOpen,
  onOpenChange: controlledOnOpenChange,
  trigger,
}: EditBranchDialogProps) {
  const [internalOpen, setInternalOpen] = useState(false);
  const open = controlledOpen !== undefined ? controlledOpen : internalOpen;
  const setOpen = controlledOnOpenChange || setInternalOpen;

  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [loading, setLoading] = useState(false);
  const { updateBranch } = useBranchStore();
  const { user } = useAuthStore();

  useEffect(() => {
    if (branch && open) {
      setName(branch.name);
      setDescription(branch.description || "");
    }
  }, [branch, open]);

  const handleSubmit = async () => {
    if (!name.trim() || !user) return;

    try {
      setLoading(true);

      const updateData: any = {
        name: name.trim(),
      };

      // Only include description if it's not empty
      if (description.trim()) {
        updateData.description = description.trim();
      } else {
        updateData.description = "";
      }

      await updateBranch(user.uid, branch.id, updateData);
      setOpen(false);
    } catch (error: any) {
      console.error("Error updating branch:", error);
      const errorMessage =
        error?.message || "Failed to update branch. Please try again.";
      alert(`Error: ${errorMessage}`);
    } finally {
      setLoading(false);
    }
  };

  const defaultTrigger = (
    <Button
      variant="ghost"
      size="sm"
      onClick={() => setOpen(true)}
      className="h-8 w-8 p-0 text-[#FAF9F6]/70 hover:text-[#FAF9F6] hover:bg-[#023020]/30"
    >
      <Edit2 className="h-4 w-4" />
    </Button>
  );

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      {trigger && <DialogTrigger asChild>{trigger}</DialogTrigger>}
      <DialogContent className="bg-[#023020]/70 border-[#023020]">
        <DialogHeader>
          <DialogTitle className="text-xl text-[#FAF9F6]">
            Edit Branch
          </DialogTitle>
          <DialogDescription className="text-[#FAF9F6]/70">
            Update the branch name and description
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-4 py-4">
          <div className="space-y-2">
            <label className="text-sm font-medium text-[#FAF9F6]">
              Branch Name *
            </label>
            <Input
              placeholder="e.g., System Design, LeetCode Problem List..."
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium text-[#FAF9F6]">
              Description (optional)
            </label>
            <Textarea
              placeholder="Brief description of this branch..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={3}
              className="resize-none"
            />
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => setOpen(false)}>
            Cancel
          </Button>
          <Button onClick={handleSubmit} disabled={loading || !name.trim()}>
            {loading ? "Saving..." : "Save Changes"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
